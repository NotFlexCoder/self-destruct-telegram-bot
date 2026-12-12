import { open, denied, chatMeta } from "../../lib/ui/ctx.js";
import { parseDuration, formatDuration, MIN_MS, MAX_MS } from "../../lib/utils/time.js";
import { saveSettings } from "../../lib/data/settings.js";
import { botRights, rightsWarning } from "../../lib/telegram/client.js";

const USAGE =
  "⏱ <b>Usage:</b> <code>/settime &lt;time&gt;</code>\n\n" +
  "Examples: <code>/settime 30s</code> · <code>/settime 5min</code> · <code>/settime 1hrs</code> · <code>/settime 1d</code> · <code>/settime 1mon</code> · <code>/settime 1h30m</code>\n" +
  "Turn off: <code>/settime off</code> or <code>/off</code>";

export default async function settime(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  const arg = flex.params.trim();
  if (!arg) {
    const current =
      c.settings.delay > 0
        ? `\n\nCurrent timer: <b>${formatDuration(c.settings.delay)}</b> (${c.settings.enabled ? "ON" : "OFF"})`
        : "";
    return c.reply(USAGE + current);
  }

  if (/^(off|0|disable|stop|none)$/i.test(arg)) {
    await saveSettings(c.chatId, { ...chatMeta(flex), enabled: false });
    return c.reply(
      "⏸ <b>Self-destruct is OFF.</b>\nYour timer is saved — use /on to resume.",
    );
  }

  const ms = parseDuration(arg);
  if (ms === null) {
    return c.reply(`❌ I couldn't read <code>${arg.replace(/</g, "&lt;")}</code> as a time.\n\n${USAGE}`);
  }
  if (ms < MIN_MS || ms > MAX_MS) {
    return c.reply("❌ The timer must be between <b>1 second</b> and <b>1 year</b>.");
  }

  await saveSettings(c.chatId, {
    ...chatMeta(flex),
    enabled: true,
    delay: ms,
    updated_by: flex.user.id,
    updated_at: Date.now(),
  });

  const rights = await botRights(c.chatId, c.chatType);
  const noun = c.chatType === "channel" ? "posts" : "messages";
  const long =
    ms > 172800000
      ? "\n\n<i>Telegram may refuse to delete very old messages in some chats, so timers above 48 hours are best-effort.</i>"
      : "";

  return c.reply(
    `✅ <b>Self-destruct is ON</b>\n⏱ New ${noun} will be deleted <b>${formatDuration(ms)}</b> after they are sent.\n\n<i>${noun[0].toUpperCase()}${noun.slice(1)} already in the chat are not affected.</i>${long}${rightsWarning(rights, c.chatType)}`,
  );
}
