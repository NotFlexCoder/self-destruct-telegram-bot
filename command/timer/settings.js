import { open, denied } from "../../lib/ui/ctx.js";
import { settingsMainView, myChatsView } from "../../lib/ui/views.js";
import { chatRows } from "../../lib/ui/chats.js";

export default async function settings(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  if (c.chatType === "private") {
    const view = myChatsView(await chatRows(flex.user.id), flex.chat.id);
    return c.reply(view.text, { buttons: view.buttons, kind: "panel" });
  }

  const view = settingsMainView(c.settings, flex.chat.title, null);
  return c.reply(view.text, { buttons: view.buttons, kind: "panel" });
}
