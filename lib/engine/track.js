import { enqueue } from "./queue.js";
import { getSettings, moveSettings } from "../data/settings.js";
import { adminIds } from "../telegram/access.js";

const COMMAND_TTL = 4000;
const SERVICE_TTL = 500;

const CONTENT = [
  ["photo", "photo"],
  ["video", "video"],
  ["animation", "animation"],
  ["audio", "audio"],
  ["voice", "voice"],
  ["video_note", "video_note"],
  ["document", "document"],
  ["sticker", "sticker"],
  ["poll", "poll"],
  ["location", "location"],
  ["venue", "location"],
  ["contact", "contact"],
  ["text", "text"],
];

const OTHER = ["dice", "game", "story", "invoice", "paid_media", "giveaway"];

export function messageKind(msg) {
  for (const [field, type] of CONTENT) {
    if (msg[field] !== undefined) return type;
  }
  if (OTHER.some((field) => msg[field] !== undefined)) return "other";
  return "service";
}

export async function trackMessage(flex, ours) {
  const msg = flex.raw;
  const chatId = flex.chat.id;
  const chatType = flex.chat.chat_type;
  if (!msg?.message_id || chatId == null) return;

  if (msg.migrate_to_chat_id) {
    await moveSettings(chatId, msg.migrate_to_chat_id).catch(() => {});
    return;
  }

  const settings = await getSettings(chatId, chatType);
  const kind = messageKind(msg);
  const now = Date.now();

  if (kind === "service") {
    if (settings.clean_service && chatType !== "private") {
      await enqueue(chatId, msg.message_id, now + SERVICE_TTL);
    }
    return;
  }

  if (ours && chatType === "channel") {
    await enqueue(chatId, msg.message_id, now);
    return;
  }

  if (ours && settings.delete_cmds) {
    await enqueue(chatId, msg.message_id, now + COMMAND_TTL);
    return;
  }

  if (!settings.enabled || !(settings.delay > 0)) return;
  if (settings.types[kind] === false) return;

  const userId = msg.from?.id;
  if (userId && settings.exempt[userId]) return;

  if (
    settings.skip_admins &&
    (chatType === "group" || chatType === "supergroup")
  ) {
    if (msg.sender_chat?.id === chatId) return;
    if (userId && (await adminIds(chatId)).has(userId)) return;
  }

  await enqueue(chatId, msg.message_id, now + settings.delay);
}
