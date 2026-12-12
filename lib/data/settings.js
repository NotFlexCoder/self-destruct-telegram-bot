import { getDB, setDB, updateDB, deleteDB } from "../../core/firebase.js";

export const TYPE_LABELS = {
  text: "Text",
  photo: "Photos",
  video: "Videos",
  animation: "GIFs",
  audio: "Audio",
  voice: "Voice",
  video_note: "Round videos",
  document: "Files",
  sticker: "Stickers",
  poll: "Polls",
  location: "Locations",
  contact: "Contacts",
  other: "Other",
};

export const OPTION_LABELS = {
  skip_admins: "Keep admins' messages",
  delete_cmds: "Remove commands quickly",
  clean_bot: "Auto-clean bot replies",
  clean_service: "Delete join/leave notices",
};

const CACHE_TTL = 15000;
const cache = new Map();

export function defaultsFor(chatType) {
  const shared = chatType !== "private";
  return {
    enabled: false,
    delay: 0,
    skip_admins: false,
    delete_cmds: shared,
    clean_bot: shared,
    clean_service: false,
    active: true,
    deleted: 0,
    types: Object.fromEntries(Object.keys(TYPE_LABELS).map((k) => [k, true])),
    exempt: {},
  };
}

export async function getSettings(chatId, chatType) {
  const hit = cache.get(chatId);
  if (hit && hit.expires > Date.now()) return hit.value;

  let stored = null;
  let ok = true;
  try {
    stored = await getDB(`sd_chats/${chatId}`);
  } catch (err) {
    ok = false;
    console.error("[settings]", err.message);
  }

  const base = defaultsFor(chatType ?? stored?.type);
  const value = {
    ...base,
    ...(stored ?? {}),
    types: { ...base.types, ...(stored?.types ?? {}) },
    exempt: stored?.exempt ?? {},
  };
  if (ok) cache.set(chatId, { value, expires: Date.now() + CACHE_TTL });
  return value;
}

export async function saveSettings(chatId, patch) {
  await updateDB(`sd_chats/${chatId}`, patch);
  cache.delete(chatId);
}

export async function saveType(chatId, key, value) {
  await updateDB(`sd_chats/${chatId}/types`, { [key]: value });
  cache.delete(chatId);
}

export async function addExempt(chatId, userId, name) {
  await setDB(`sd_chats/${chatId}/exempt/${userId}`, { n: name });
  cache.delete(chatId);
}

export async function removeExempt(chatId, userId) {
  await deleteDB(`sd_chats/${chatId}/exempt/${userId}`);
  cache.delete(chatId);
}

export async function moveSettings(fromId, toId) {
  const old = await getDB(`sd_chats/${fromId}`);
  if (!old) return;
  await setDB(`sd_chats/${toId}`, { ...old, migrated_from: fromId });
  await deleteDB(`sd_chats/${fromId}`);
  cache.delete(fromId);
  cache.delete(toId);
}

export function forget(chatId) {
  cache.delete(chatId);
}
