import { API, buildMarkup } from "../../core/bot.js";
import { enqueue } from "../engine/queue.js";

let me = null;

export async function getBotInfo() {
  if (!me) me = await API.getMe();
  return me;
}

export async function isMe(username) {
  if (!username) return true;
  const info = await getBotInfo();
  return String(info.username).toLowerCase() === String(username).toLowerCase();
}

export async function say(chatId, text, options = {}) {
  const payload = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
  };
  if (options.replyTo) {
    payload.reply_parameters = {
      message_id: options.replyTo,
      allow_sending_without_reply: true,
    };
  }
  const markup = await buildMarkup(options.buttons ?? null);
  if (markup) payload.reply_markup = markup;
  const sent = await API.sendMessage(payload);
  if (options.ttl && sent?.message_id) {
    await enqueue(chatId, sent.message_id, Date.now() + options.ttl).catch(() => {});
  }
  return sent;
}

export async function editPanel(chatId, messageId, text, buttons) {
  const payload = {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
  };
  const markup = await buildMarkup(buttons ?? null);
  if (markup) payload.reply_markup = markup;
  try {
    await API.editMessageText(payload);
  } catch (err) {
    if (!/not modified/i.test(err.message)) throw err;
  }
}

export async function botRights(chatId, chatType) {
  if (chatType === "private") return { ok: true, canPost: true };
  try {
    const info = await getBotInfo();
    const member = await API.getChatMember({ chat_id: chatId, user_id: info.id });
    const creator = member.status === "creator";
    const admin = creator || member.status === "administrator";
    const canDelete = creator || member.can_delete_messages === true;
    const canPost =
      chatType !== "channel" || creator || member.can_post_messages === true;
    return { ok: admin && canDelete, admin, canDelete, canPost };
  } catch {
    return { ok: false, unknown: true };
  }
}

export function rightsWarning(rights, chatType) {
  if (rights.ok && rights.canPost) return "";
  if (rights.unknown) {
    return "\n\n⚠️ I couldn't verify my permissions. Make sure I'm an admin with <b>Delete messages</b>.";
  }
  const missing = [];
  if (!rights.admin) missing.push("be an <b>admin</b>");
  if (rights.admin && !rights.canDelete) missing.push("have the <b>Delete messages</b> right");
  if (chatType === "channel" && rights.admin && !rights.canPost) {
    missing.push("have the <b>Post messages</b> right");
  }
  if (!missing.length) return "";
  return `\n\n⚠️ I need to ${missing.join(" and ")} here, otherwise nothing can be deleted.`;
}
