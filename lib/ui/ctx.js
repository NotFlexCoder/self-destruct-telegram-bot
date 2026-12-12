import { getSettings } from "../data/settings.js";
import { isAuthorized } from "../telegram/access.js";
import { say } from "../telegram/client.js";
import { addLinkOnce } from "../data/links.js";

export const BOT_TTL = 30000;
export const PANEL_TTL = 180000;
export const DENIED_TTL = 8000;

export function replyTtl(settings, chatType, kind = "normal") {
  if (settings.clean_bot) return kind === "panel" ? PANEL_TTL : BOT_TTL;
  if (chatType === "private" && settings.enabled && settings.delay) {
    return settings.delay;
  }
  return 0;
}

export async function open(flex, { admin = true } = {}) {
  const chatId = flex.chat.id;
  const chatType = flex.chat.chat_type;
  const settings = await getSettings(chatId, chatType);
  const allowed = admin ? await isAuthorized(flex) : true;
  const replyTo = chatType === "channel" ? null : flex.message_id;

  if (
    admin &&
    allowed &&
    (chatType === "group" || chatType === "supergroup") &&
    flex.user.id > 0 &&
    !flex.senderChatId
  ) {
    addLinkOnce(flex.user.id, {
      id: chatId,
      title: flex.chat.title,
      type: chatType,
    });
  }

  const reply = async (text, options = {}) => {
    if (chatType === "channel") return null;
    return say(chatId, text, {
      replyTo,
      ttl: replyTtl(settings, chatType, options.kind),
      ...options,
    });
  };

  return { chatId, chatType, settings, allowed, reply, flex };
}

export function denied(c) {
  return c.reply("🔒 Only chat admins can do that.", { ttl: DENIED_TTL });
}

export function chatMeta(flex) {
  return {
    title: flex.chat.title || flex.user.first_name || "",
    type: flex.chat.chat_type,
    active: true,
  };
}

export function displayName(user) {
  const full = [user?.first_name, user?.last_name].filter(Boolean).join(" ");
  return full || user?.username || String(user?.id ?? "user");
}
