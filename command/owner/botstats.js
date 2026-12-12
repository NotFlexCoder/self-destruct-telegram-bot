import { getDB } from "../../core/firebase.js";
import { open } from "../../lib/ui/ctx.js";
import { isOwner } from "../../lib/telegram/access.js";
import { memorySize } from "../../lib/engine/queue.js";

export default async function botstats(flex) {
  if (!isOwner(flex.user.id)) return;
  const c = await open(flex, { admin: false });

  const [users, chats, total] = await Promise.all([
    getDB("sd_users").catch(() => null),
    getDB("sd_chats").catch(() => null),
    getDB("sd_stats/deleted").catch(() => 0),
  ]);

  const rows = Object.values(chats ?? {});
  const count = (type) => rows.filter((row) => row.type === type && row.active !== false).length;
  const running = rows.filter((row) => row.enabled && row.active !== false).length;

  return c.reply(
    `🛠 <b>Bot stats</b>\n\n` +
      `Users: <b>${Object.keys(users ?? {}).length}</b>\n` +
      `Groups: <b>${count("group") + count("supergroup")}</b>\n` +
      `Channels: <b>${count("channel")}</b>\n` +
      `Chats with timer ON: <b>${running}</b>\n` +
      `Messages deleted: <b>${total ?? 0}</b>\n` +
      `In-memory queue: <b>${memorySize()}</b>\n` +
      `Uptime: <b>${Math.round(process.uptime() / 60)} min</b>`,
  );
}
