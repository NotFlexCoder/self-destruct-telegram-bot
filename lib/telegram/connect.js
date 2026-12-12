import { API } from "../../core/bot.js";
import { userIsAdmin } from "./access.js";
import { botRights, say } from "./client.js";
import { addLink } from "../data/links.js";
import { getSettings, saveSettings, forget } from "../data/settings.js";
import { settingsMainView } from "../ui/views.js";

const ALLOWED = new Set(["channel", "group", "supergroup"]);

export async function resolveChat(input) {
  const raw = String(input ?? "").trim();
  if (!raw) return null;
  let ref = raw;
  if (/^https?:\/\/t\.me\//i.test(raw)) ref = "@" + raw.split("/").pop().split("?")[0];
  else if (/^-?\d+$/.test(raw)) ref = Number(raw);
  else if (!raw.startsWith("@")) ref = "@" + raw;
  try {
    return await API.getChat({ chat_id: ref });
  } catch {
    return null;
  }
}

export async function connectChat(flex, info) {
  const chatId = flex.chat.id;
  if (!info || !ALLOWED.has(info.type)) {
    return say(chatId, "❌ I couldn't find that group or channel. Check the name and try again.", {});
  }

  const rights = await botRights(info.id, info.type);
  if (rights.unknown) {
    return say(
      chatId,
      `❌ I'm not in <b>${info.title ?? "that chat"}</b> yet.\nAdd me as an admin first, then try again.`,
      {},
    );
  }

  if (!(await userIsAdmin(info.id, flex.user.id))) {
    return say(chatId, "🔒 Only admins of that chat can manage it.", {});
  }

  await saveSettings(info.id, { title: info.title ?? "", type: info.type, active: true });
  await addLink(flex.user.id, { id: info.id, title: info.title, type: info.type });
  forget(info.id);

  const settings = await getSettings(info.id, info.type);
  const view = settingsMainView(settings, info.title, info.id);
  const note = rights.ok
    ? ""
    : "\n\n⚠️ I still need the <b>Delete messages</b> right in that chat.";
  return say(chatId, `✅ <b>${info.title}</b> is connected.${note}\n\n${view.text}`, {
    buttons: view.buttons,
  });
}
