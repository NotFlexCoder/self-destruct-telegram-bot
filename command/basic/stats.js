import { open } from "../../lib/ui/ctx.js";
import { pendingCount } from "../../lib/engine/queue.js";

export default async function stats(flex) {
  const c = await open(flex, { admin: false });
  const queued = await pendingCount(c.chatId).catch(() => "?");
  return c.reply(
    `📈 <b>Chat stats</b>\n\nDeleted so far: <b>${c.settings.deleted ?? 0}</b>\nWaiting to be deleted: <b>${queued}</b>`,
  );
}
