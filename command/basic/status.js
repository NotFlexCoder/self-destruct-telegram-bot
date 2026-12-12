import { open } from "../../lib/ui/ctx.js";
import { secureInput } from "../../core/security.js";
import { formatDuration } from "../../lib/utils/time.js";
import { pendingCount } from "../../lib/engine/queue.js";
import { botRights, rightsWarning } from "../../lib/telegram/client.js";
import { TYPE_LABELS, OPTION_LABELS } from "../../lib/data/settings.js";

export default async function status(flex) {
  const c = await open(flex, { admin: false });
  const s = c.settings;

  const [rights, queued] = await Promise.all([
    botRights(c.chatId, c.chatType),
    pendingCount(c.chatId).catch(() => null),
  ]);

  const on = s.enabled && s.delay > 0;
  const off = Object.keys(TYPE_LABELS).filter((k) => s.types[k] === false);
  const types = off.length ? `all except ${off.map((k) => TYPE_LABELS[k]).join(", ")}` : "all";
  const options = Object.keys(OPTION_LABELS)
    .map((k) => `${s[k] ? "✅" : "❌"} ${OPTION_LABELS[k]}`)
    .join("\n");
  const exempt = Object.keys(s.exempt ?? {}).length;
  const lastError = s.last_error
    ? `\n\n⚠️ Last delete error: <code>${secureInput(String(s.last_error))}</code>`
    : "";

  return c.reply(
    `📊 <b>Self-Destruct Status</b>\n` +
      `<i>${secureInput(flex.chat.title || "this chat")}</i>\n\n` +
      `State: <b>${on ? "🟢 ON" : "🔴 OFF"}</b>\n` +
      `Timer: <b>${s.delay > 0 ? formatDuration(s.delay) : "not set"}</b>\n` +
      `Waiting to be deleted: <b>${queued ?? "?"}</b>\n` +
      `Deleted so far: <b>${s.deleted ?? 0}</b>\n` +
      `Types: ${types}\n` +
      `Exempt users: ${exempt}\n\n` +
      `${options}${lastError}${rightsWarning(rights, c.chatType)}`,
  );
}
