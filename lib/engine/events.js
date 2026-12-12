import { updateDB, setDB } from "../../core/firebase.js";
import { cancelChat } from "./queue.js";
import { forget } from "../data/settings.js";
import { addLink } from "../data/links.js";
import { say, botRights, rightsWarning } from "../telegram/client.js";

const GREETING_TTL = 120000;

export async function handleMemberUpdate(flex) {
  const update = flex.memberUpdate;
  if (!update) return;

  const chatId = flex.chat.id;
  const chatType = flex.chat.chat_type;
  const before = update.old_chat_member?.status;
  const after = update.new_chat_member?.status;

  if (chatType === "private") {
    await updateDB(`sd_users/${update.from.id}`, {
      active: after !== "kicked",
    }).catch(() => {});
    return;
  }

  if (after === "left" || after === "kicked") {
    await cancelChat(chatId).catch(() => {});
    await updateDB(`sd_chats/${chatId}`, { active: false }).catch(() => {});
    forget(chatId);
    return;
  }

  const joined = before === "left" || before === "kicked" || !before;
  const promoted = before !== "administrator" && after === "administrator";
  if (!joined && !promoted) return;

  await updateDB(`sd_chats/${chatId}`, {
    title: flex.chat.title,
    type: chatType,
    active: true,
    added_by: update.from.id,
  }).catch(() => {});
  forget(chatId);
  if (update.from?.id) {
    await addLink(update.from.id, {
      id: chatId,
      title: flex.chat.title,
      type: chatType,
    }).catch(() => {});
  }

  const rights = await botRights(chatId, chatType);
  const target = chatType === "channel" ? "posts" : "messages";
  const text =
    `👋 <b>Self-Destruct Bot is here!</b>\n\n` +
    `I delete ${target} automatically after a timer you choose.\n\n` +
    `▫️ <code>/settime 1h</code> — turn it on (<code>30s</code>, <code>5min</code>, <code>1hrs</code>, <code>1d</code>, <code>1mon</code> …)\n` +
    `▫️ <code>/off</code> and <code>/on</code> — pause or resume\n` +
    `▫️ <code>/settings</code> — control panel with buttons\n` +
    `▫️ <code>/help</code> — simple guide` +
    rightsWarning(rights, chatType);

  if (chatType === "channel") return;
  await say(chatId, text, { ttl: GREETING_TTL }).catch(() => {});
}

export async function registerUser(flex) {
  if (flex.chat.chat_type !== "private") return;
  await setDB(`sd_users/${flex.user.id}`, {
    n: flex.user.first_name,
    u: flex.user.username,
    active: true,
    at: Date.now(),
  }).catch(() => {});
}
