import { open, denied, chatMeta } from "../../lib/ui/ctx.js";
import { saveSettings } from "../../lib/data/settings.js";

export default async function off(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  await saveSettings(c.chatId, { ...chatMeta(flex), enabled: false });
  return c.reply(
    "🔴 <b>Self-destruct is OFF.</b>\nNew messages will stay. Messages already queued will still be deleted on schedule — use /keepall to cancel them.",
  );
}
