import { open, denied } from "../../lib/ui/ctx.js";
import { purgeChat } from "../../lib/engine/queue.js";

export default async function purge(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  const count = await purgeChat(c.chatId);
  return c.reply(`🧹 Deleting <b>${count}</b> queued message${count === 1 ? "" : "s"} now.`);
}
