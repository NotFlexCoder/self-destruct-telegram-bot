import { trackMessage } from "./track.js";
import { handleMemberUpdate } from "./events.js";
import { isMe } from "../telegram/client.js";

export async function handleUpdate(flex, router) {
  const type = flex.updateType;

  if (type === "my_chat_member") return handleMemberUpdate(flex);
  if (type.startsWith("edited")) return;

  if (type === "message" || type === "channel_post") {
    const foreign =
      Boolean(flex.command) && !(await isMe(flex.commandTarget));
    const ours = Boolean(flex.command) && !foreign && router.commandMap.has(flex.command);
    await trackMessage(flex, ours);
    if (foreign) return;
  }

  const routable =
    flex.command ||
    flex.isCallback ||
    flex.isInlineQuery ||
    flex.chat.chat_type === "private";
  if (!routable) return;

  await router.dispatch(flex);
}
