import { getDB, setDB, deleteDB } from "../../core/firebase.js";

const seen = new Set();

export async function addLink(userId, chat) {
  await setDB(`sd_owners/${userId}/${chat.id}`, {
    t: chat.title ?? "",
    k: chat.type ?? "",
    at: Date.now(),
  });
  seen.add(`${userId}_${chat.id}`);
}

export function addLinkOnce(userId, chat) {
  const key = `${userId}_${chat.id}`;
  if (seen.has(key)) return;
  seen.add(key);
  addLink(userId, chat).catch(() => seen.delete(key));
}

export async function removeLink(userId, chatId) {
  seen.delete(`${userId}_${chatId}`);
  await deleteDB(`sd_owners/${userId}/${chatId}`);
}

export async function getLinks(userId) {
  const node = await getDB(`sd_owners/${userId}`);
  return Object.entries(node ?? {}).map(([id, row]) => ({
    id: Number(id),
    title: row.t || String(id),
    type: row.k,
  }));
}
