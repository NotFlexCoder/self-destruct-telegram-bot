import { open } from "../../lib/ui/ctx.js";
import { getBotInfo } from "../../lib/telegram/client.js";
import { registerUser } from "../../lib/engine/events.js";
import { homeView } from "../../lib/ui/views.js";

export default async function start(flex) {
  const c = await open(flex, { admin: false });
  const me = await getBotInfo();
  await registerUser(flex);

  const view = homeView(me, c.chatType === "private");
  return c.reply(view.text, { buttons: view.buttons, kind: "panel" });
}
