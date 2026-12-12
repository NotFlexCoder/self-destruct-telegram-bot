import { open, denied, displayName } from "../../lib/ui/ctx.js";
import { removeExempt } from "../../lib/data/settings.js";
import { secureInput } from "../../core/security.js";

export default async function unexempt(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);
  if (c.chatType === "private" || c.chatType === "channel") {
    return c.reply("ℹ️ This only works in groups.");
  }

  const target = flex.replyTo?.from;
  const typed = /^\d{4,}$/.test(flex.params.trim()) ? Number(flex.params.trim()) : null;
  const userId = target?.id ?? typed;
  if (!userId) {
    return c.reply("↩️ Reply to a user's message with /unexempt, or send <code>/unexempt &lt;user_id&gt;</code>.");
  }

  const name = target ? displayName(target) : String(userId);
  await removeExempt(c.chatId, userId);
  return c.reply(`🗑 <b>${secureInput(name)}</b> is no longer exempt.`);
}
