import { open, denied, chatMeta } from "../../lib/ui/ctx.js";
import { formatDuration } from "../../lib/utils/time.js";
import { saveSettings } from "../../lib/data/settings.js";
import { botRights, rightsWarning } from "../../lib/telegram/client.js";

export default async function on(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  if (!(c.settings.delay > 0)) {
    return c.reply("⏱ No timer is set yet. Use <code>/settime 1h</code> first.");
  }

  await saveSettings(c.chatId, { ...chatMeta(flex), enabled: true });
  const rights = await botRights(c.chatId, c.chatType);
  return c.reply(
    `🟢 <b>Self-destruct is ON</b>\n⏱ Timer: <b>${formatDuration(c.settings.delay)}</b>${rightsWarning(rights, c.chatType)}`,
  );
}
