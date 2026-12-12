import { connectChat } from "../../lib/telegram/connect.js";

export const commandName = "__message__";

export default async function onMessage(flex) {
  if (flex.chat.chat_type !== "private") return;

  const origin = flex.raw?.forward_origin;
  const info =
    origin?.type === "channel" ? origin.chat : flex.raw?.forward_from_chat ?? null;
  if (!info || info.type !== "channel") return;

  return connectChat(flex, info);
}
