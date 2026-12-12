import { open } from "../../lib/ui/ctx.js";
import { myChatsView } from "../../lib/ui/views.js";
import { chatRows } from "../../lib/ui/chats.js";

export default async function mychats(flex) {
  const c = await open(flex, { admin: false });
  if (c.chatType !== "private") {
    return c.reply("🗂 Open me in a <b>private chat</b> and send /mychats to manage all your groups and channels there.");
  }

  const view = myChatsView(await chatRows(flex.user.id), flex.chat.id);
  return c.reply(view.text, { buttons: view.buttons, kind: "panel" });
}
