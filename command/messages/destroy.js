import { open, denied } from "../../lib/ui/ctx.js";
import { parseDuration, formatDuration, MIN_MS, MAX_MS } from "../../lib/utils/time.js";
import { enqueue } from "../../lib/engine/queue.js";

export default async function destroy(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  const target = flex.replyTo?.message_id;
  if (!target) {
    return c.reply("↩️ Reply to a message with <code>/destroy 10m</code> (or just /destroy to delete it right away).");
  }

  const arg = flex.params.trim();
  const ms = arg ? parseDuration(arg) : MIN_MS;
  if (ms === null || ms < MIN_MS || ms > MAX_MS) {
    return c.reply("❌ Use a time between 1 second and 1 year, like <code>/destroy 10m</code>.");
  }

  await enqueue(c.chatId, target, Date.now() + ms);
  return c.reply(`💣 That message will be deleted in <b>${formatDuration(ms)}</b>.`);
}
