import { API } from "../../core/bot.js";

const ANONYMOUS_ADMIN_ID = 1087968824;
const ADMIN_TTL = 120000;
const adminCache = new Map();

export async function isAuthorized(flex) {
  const type = flex.chat.chat_type;
  if (type === "private") return true;
  if (!flex.isCallback && flex.updateType === "channel_post") return true;
  if (flex.senderChatId && flex.senderChatId === flex.chat.id) return true;
  if (flex.user.id === ANONYMOUS_ADMIN_ID) return true;
  return userIsAdmin(flex.chat.id, flex.user.id);
}

export async function userIsAdmin(chatId, userId) {
  try {
    const member = await API.getChatMember({ chat_id: chatId, user_id: userId });
    return member.status === "administrator" || member.status === "creator";
  } catch {
    return false;
  }
}

export async function adminIds(chatId) {
  const hit = adminCache.get(chatId);
  if (hit && hit.expires > Date.now()) return hit.ids;
  let ids = new Set();
  try {
    const list = await API.getChatAdministrators({ chat_id: chatId });
    ids = new Set(list.map((entry) => entry.user.id));
  } catch {
    return ids;
  }
  adminCache.set(chatId, { ids, expires: Date.now() + ADMIN_TTL });
  return ids;
}

export function isOwner(userId) {
  return String(process.env.OWNER_ID ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .includes(String(userId));
}
