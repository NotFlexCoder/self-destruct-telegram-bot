import { open } from "../../lib/ui/ctx.js";
import { helpMenuView } from "../../lib/ui/views.js";

export default async function help(flex) {
  const c = await open(flex, { admin: false });
  const view = helpMenuView(c.chatType === "private");
  return c.reply(view.text, { buttons: view.buttons, kind: "panel" });
}
