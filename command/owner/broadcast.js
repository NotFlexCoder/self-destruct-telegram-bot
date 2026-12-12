import { getDB } from "../../core/firebase.js";
import { API } from "../../core/bot.js";
import { Utils } from "../../core/utils.js";
import { open } from "../../lib/ui/ctx.js";
import { isOwner } from "../../lib/telegram/access.js";

export default async function broadcast(flex) {
  if (!isOwner(flex.user.id)) return;
  const c = await open(flex, { admin: false });

  const text = flex.params.trim();
  if (!text) return c.reply("Usage: <code>/broadcast &lt;html text&gt;</code>");

  const [users, chats] = await Promise.all([
    getDB("sd_users").catch(() => null),
    getDB("sd_chats").catch(() => null),
  ]);

  const targets = [
    ...Object.entries(users ?? {})
      .filter(([, row]) => row.active !== false)
      .map(([id]) => Number(id)),
    ...Object.entries(chats ?? {})
      .filter(([, row]) => row.active !== false && ["group", "supergroup"].includes(row.type))
      .map(([id]) => Number(id)),
  ];

  let sent = 0;
  let failed = 0;
  for (const chat_id of targets) {
    try {
      await API.sendMessage({ chat_id, text, parse_mode: "HTML" });
      sent++;
    } catch {
      failed++;
    }
    await Utils.sleep(40);
  }

  return c.reply(`📢 Broadcast finished.\n✅ Sent: <b>${sent}</b>\n❌ Failed: <b>${failed}</b>`);
}
