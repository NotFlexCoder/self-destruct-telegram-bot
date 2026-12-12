import { open } from "../../lib/ui/ctx.js";
import { resolveChat, connectChat } from "../../lib/telegram/connect.js";

export default async function connect(flex) {
  const c = await open(flex, { admin: false });
  if (c.chatType !== "private") {
    return c.reply("📢 Send this in a <b>private chat</b> with me.");
  }

  const arg = flex.params.trim();
  if (!arg) {
    return c.reply(
      "📢 <b>Connect a channel or group</b>\n\nSend <code>/connect @channelname</code>\nor forward any post from the channel to me.\n\nI must already be an admin there, and so must you.",
    );
  }

  return connectChat(flex, await resolveChat(arg));
}
