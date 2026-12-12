import { open, denied, displayName } from "../../lib/ui/ctx.js";
import { addExempt } from "../../lib/data/settings.js";
import { secureInput } from "../../core/security.js";

export default async function exempt(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);
  if (c.chatType === "private" || c.chatType === "channel") {
    return c.reply("ℹ️ This only works in groups.");
  }

  const target = flex.replyTo?.from;
  const typed = /^\d{4,}$/.test(flex.params.trim()) ? Number(flex.params.trim()) : null;
  const userId = target?.id ?? typed;
  if (!userId) {
    return c.reply("↩️ Reply to a user's message with /exempt, or send <code>/exempt &lt;user_id&gt;</code>.");
  }

  const name = target ? displayName(target) : String(userId);
  await addExempt(c.chatId, userId, name);
  return c.reply(`🛡 <b>${secureInput(name)}</b> is now exempt — their messages won't self-destruct.`);
}
