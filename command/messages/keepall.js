import { open, denied } from "../../lib/ui/ctx.js";
import { cancelChat } from "../../lib/engine/queue.js";

export default async function keepall(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  const count = await cancelChat(c.chatId);
  return c.reply(`🔒 Cancelled <b>${count}</b> queued deletion${count === 1 ? "" : "s"}.`);
}
