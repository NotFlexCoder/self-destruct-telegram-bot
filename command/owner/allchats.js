import { getDB } from "../../core/firebase.js";
import { secureInput } from "../../core/security.js";
import { open } from "../../lib/ui/ctx.js";
import { isOwner } from "../../lib/telegram/access.js";
import { shortDuration } from "../../lib/utils/time.js";

export default async function chats(flex) {
  if (!isOwner(flex.user.id)) return;
  const c = await open(flex, { admin: false });

  const all = (await getDB("sd_chats").catch(() => null)) ?? {};
  const rows = Object.entries(all)
    .filter(([, row]) => row.active !== false && row.type !== "private")
    .slice(-25)
    .map(([id, row]) => {
      const state = row.enabled && row.delay ? `🟢 ${shortDuration(row.delay)}` : "🔴";
      return `${state} ${secureInput(row.title || id)} <code>${id}</code> · ${row.type}`;
    });

  return c.reply(rows.length ? `📋 <b>Chats</b>\n\n${rows.join("\n")}` : "No chats yet.", { kind: "panel" });
}
