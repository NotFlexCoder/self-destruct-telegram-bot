import { API } from "../../core/bot.js";
import { getDB, setDB, updateDB, deleteDB, queryDB } from "../../core/firebase.js";

const WINDOW = 60000;
const BATCH = 100;
const MAX_TRIES = 3;
const CONCURRENCY = 8;
const mem = new Map();
const errored = new Set();
let ticking = false;
let syncing = false;
let warnedIndex = false;

const keyOf = (chatId, messageId) => `${chatId}_${messageId}`;

function entries(node) {
  return Object.entries(node ?? {}).map(([k, v]) => ({ k, ...v }));
}

async function pool(tasks, limit) {
  const queue = [...tasks];
  const workers = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) await queue.shift()();
  });
  await Promise.all(workers);
}

async function removeRows(keys) {
  for (let i = 0; i < keys.length; i += 200) {
    const patch = Object.fromEntries(keys.slice(i, i + 200).map((k) => [k, null]));
    await updateDB("sd_queue", patch);
  }
}

export async function enqueue(chatId, messageId, at) {
  const key = keyOf(chatId, messageId);
  await setDB(`sd_queue/${key}`, { c: chatId, m: messageId, t: at });
  if (at - Date.now() <= WINDOW) {
    mem.set(key, { k: key, c: chatId, m: messageId, t: at, a: 0, s: Date.now() });
  } else {
    mem.delete(key);
  }
}

export async function cancel(chatId, messageId) {
  const key = keyOf(chatId, messageId);
  mem.delete(key);
  await deleteDB(`sd_queue/${key}`);
}

async function listChat(chatId) {
  try {
    return entries(await queryDB("sd_queue", { orderBy: "c", equalTo: chatId }));
  } catch {
    const all = await getDB("sd_queue");
    return entries(all).filter((row) => row.c === chatId);
  }
}

export async function pendingCount(chatId) {
  return (await listChat(chatId)).length;
}

export async function cancelChat(chatId) {
  const rows = await listChat(chatId);
  for (const row of rows) mem.delete(row.k);
  await removeRows(rows.map((row) => row.k));
  return rows.length;
}

export async function purgeChat(chatId) {
  const rows = await listChat(chatId);
  const now = Date.now();
  for (const row of rows) {
    mem.set(row.k, { k: row.k, c: row.c, m: row.m, t: now, a: 0, s: now });
  }
  return rows.length;
}

export function memorySize() {
  return mem.size;
}

async function drop(items) {
  for (const item of items) mem.delete(item.k);
  await removeRows(items.map((item) => item.k)).catch(() => {});
}

async function finish(chatId, items) {
  await drop(items);
  const stamp = { ".sv": { increment: items.length } };
  await setDB(`sd_chats/${chatId}/deleted`, stamp).catch(() => {});
  await setDB("sd_stats/deleted", stamp).catch(() => {});
  if (errored.delete(chatId)) {
    await deleteDB(`sd_chats/${chatId}/last_error`).catch(() => {});
  }
}

async function failed(chatId, items, message) {
  const retry = /retry after (\d+)/i.exec(message);
  if (retry) {
    const until = Date.now() + (Number(retry[1]) + 1) * 1000;
    for (const item of items) item.r = until;
    return;
  }

  const gone =
    /chat not found|bot was kicked|bot is not a member|group chat was upgraded|bot was blocked|chat_id is empty|user is deactivated/i;
  if (gone.test(message)) {
    await drop(items);
    await updateDB(`sd_chats/${chatId}`, { active: false }).catch(() => {});
    return;
  }

  for (const item of items) {
    item.a = (item.a ?? 0) + 1;
    item.r = Date.now() + 5000 * item.a;
  }
  const dead = items.filter((item) => item.a >= MAX_TRIES);
  if (dead.length) {
    await drop(dead);
    errored.add(chatId);
    await setDB(`sd_chats/${chatId}/last_error`, message.slice(0, 200)).catch(() => {});
  }
}

async function flush(chatId, items) {
  for (const item of items) item.busy = true;
  try {
    await API.deleteMessages({
      chat_id: chatId,
      message_ids: items.map((item) => item.m),
    });
    await finish(chatId, items);
  } catch (err) {
    await failed(chatId, items, String(err.message));
  } finally {
    for (const item of items) item.busy = false;
  }
}

export async function tick() {
  if (ticking) return;
  ticking = true;
  try {
    const now = Date.now();
    const byChat = new Map();
    for (const item of mem.values()) {
      if (item.busy || Math.max(item.t, item.r ?? 0) > now) continue;
      if (!byChat.has(item.c)) byChat.set(item.c, []);
      byChat.get(item.c).push(item);
    }
    const tasks = [...byChat].map(([chatId, items]) => async () => {
      for (let i = 0; i < items.length; i += BATCH) {
        await flush(chatId, items.slice(i, i + BATCH));
      }
    });
    await pool(tasks, CONCURRENCY);
  } catch (err) {
    console.error("[queue] tick", err.message);
  } finally {
    ticking = false;
  }
}

export async function reconcile(ahead = WINDOW) {
  if (syncing) return;
  syncing = true;
  try {
    const limit = Date.now() + ahead;
    let rows;
    try {
      rows = entries(
        await queryDB("sd_queue", { orderBy: "t", endAt: limit, limitToFirst: 1000 }),
      );
    } catch (err) {
      if (!warnedIndex) {
        warnedIndex = true;
        console.warn(
          "[queue] Firebase index missing, falling back to full scan. Apply firebase.rules.json for best performance.",
        );
      }
      rows = entries(await getDB("sd_queue")).filter((row) => row.t <= limit);
    }

    const seen = new Set();
    for (const row of rows) {
      seen.add(row.k);
      if (!mem.has(row.k)) {
        mem.set(row.k, { k: row.k, c: row.c, m: row.m, t: row.t, a: 0, s: Date.now() });
      }
    }
    const now = Date.now();
    for (const [key, item] of mem) {
      if (!seen.has(key) && !item.busy && now - item.s > 15000 && item.t <= limit) {
        mem.delete(key);
      }
    }
  } catch (err) {
    console.error("[queue] reconcile", err.message);
  } finally {
    syncing = false;
  }
}

export function startSweeper() {
  reconcile();
  setInterval(tick, 1000);
  setInterval(reconcile, 20000);
}

export async function sweepNow() {
  await reconcile(0);
  await tick();
}

export async function holdUntilDue(maxWait) {
  const deadline = Date.now() + maxWait;
  for (;;) {
    let next = Infinity;
    for (const item of mem.values()) {
      if (!item.busy) next = Math.min(next, Math.max(item.t, item.r ?? 0));
    }
    if (!Number.isFinite(next) || next > deadline) return;
    const wait = next - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait + 50));
    await tick();
  }
}
