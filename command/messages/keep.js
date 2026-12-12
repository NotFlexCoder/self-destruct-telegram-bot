import { open, denied } from "../../lib/ui/ctx.js";
import { cancel } from "../../lib/engine/queue.js";

export default async function keep(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  const target = flex.replyTo?.message_id;
  if (!target) return c.reply("↩️ Reply to the message you want to keep with /keep.");

  await cancel(c.chatId, target);
  return c.reply("🔒 That message will be kept — its deletion was cancelled.");
}
