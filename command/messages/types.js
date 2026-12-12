import { open, denied } from "../../lib/ui/ctx.js";
import { settingsTypesView } from "../../lib/ui/views.js";

export default async function types(flex) {
  const c = await open(flex);
  if (!c.allowed) return denied(c);

  const title = c.chatType === "private" ? "Private chat" : flex.chat.title;
  const view = settingsTypesView(c.settings, title, null);
  return c.reply(view.text, { buttons: view.buttons, kind: "panel" });
}
