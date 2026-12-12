import { open, denied } from "../../lib/ui/ctx.js";
import { secureInput } from "../../core/security.js";

export default async function exempts(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  const rows = Object.entries(c.settings.exempt ?? {});
  if (!rows.length) return c.reply("🛡 No exempt users. Reply to someone with /exempt to add one.");

  const list = rows
    .slice(0, 40)
    .map(([id, info]) => `• ${secureInput(String(info?.n ?? id))} (<code>${id}</code>)`)
    .join("\n");
  return c.reply(`🛡 <b>Exempt users (${rows.length})</b>\n\n${list}`);
}
