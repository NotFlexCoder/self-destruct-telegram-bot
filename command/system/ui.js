import { API } from "../../core/bot.js";
import { isAuthorized, userIsAdmin } from "../../lib/telegram/access.js";
import { getBotInfo, editPanel } from "../../lib/telegram/client.js";
import { getSettings, saveSettings, saveType, TYPE_LABELS, OPTION_LABELS } from "../../lib/data/settings.js";
import { chatRows } from "../../lib/ui/chats.js";
import { enqueue } from "../../lib/engine/queue.js";
import { PANEL_TTL, replyTtl } from "../../lib/ui/ctx.js";
import { PAGES } from "../../lib/ui/help.js";
import {
  homeView,
  helpMenuView,
  helpTopicView,
  myChatsView,
  settingsView,
} from "../../lib/ui/views.js";

const SETTINGS_PAGES = new Set(["s", "st", "so", "pick"]);
const ACTIONS = new Set(["on", "off", "t", "ty", "op"]);

async function answer(flex, text = "", alert = false) {
  await API.answerCallbackQuery({
    callback_query_id: flex.callbackQueryId,
    text,
    show_alert: alert,
  }).catch(() => {});
}

function parse(flex) {
  const tokens = flex.params.trim().split(/\s+/).filter(Boolean);
  let target = null;
  const last = tokens.at(-1);
  const match = last && /^c(-?\d+)$/.exec(last);
  if (match) {
    target = Number(match[1]);
    tokens.pop();
  }
  return { page: tokens[0] ?? "home", arg: tokens[1], target };
}

async function resolve(flex, target) {
  const isPrivate = flex.chat.chat_type === "private";
  if (isPrivate && target != null && target !== flex.chat.id) {
    if (!(await userIsAdmin(target, flex.user.id))) {
      return { error: "You are not an admin of that chat." };
    }
    const settings = await getSettings(target);
    if (settings.active === false) return { error: "I'm no longer in that chat." };
    return {
      chatId: target,
      chatType: settings.type,
      title: settings.title,
      target,
    };
  }
  if (!(await isAuthorized(flex))) return { error: "Only chat admins can use this." };
  return {
    chatId: flex.chat.id,
    chatType: flex.chat.chat_type,
    title: isPrivate ? "Private chat" : flex.chat.title,
    target: isPrivate ? target : null,
  };
}

async function keepAlive(flex) {
  const own = await getSettings(flex.chat.id, flex.chat.chat_type);
  const ttl = replyTtl(own, flex.chat.chat_type, "panel");
  if (ttl) await enqueue(flex.chat.id, flex.message_id, Date.now() + Math.max(ttl, PANEL_TTL)).catch(() => {});
}

async function show(flex, view) {
  await editPanel(flex.chat.id, flex.message_id, view.text, view.buttons).catch((err) =>
    console.error("[ui]", err.message),
  );
  await keepAlive(flex);
}

export default async function ui(flex) {
  if (!flex.isCallback) return;

  const { page, arg, target } = parse(flex);
  const isPrivate = flex.chat.chat_type === "private";

  if (page === "x") {
    await API.deleteMessage({ chat_id: flex.chat.id, message_id: flex.message_id }).catch(() => {});
    return answer(flex);
  }

  if (page === "home") {
    await show(flex, homeView(await getBotInfo(), isPrivate));
    return answer(flex);
  }

  if (page === "h") {
    await show(flex, arg && PAGES[arg] ? helpTopicView(arg) : helpMenuView(isPrivate));
    return answer(flex);
  }

  if (page === "mc") {
    if (!isPrivate) return answer(flex, "Open me in a private chat to see your chats.", true);
    await show(flex, myChatsView(await chatRows(flex.user.id), flex.chat.id));
    return answer(flex);
  }

  const known = SETTINGS_PAGES.has(page) || ACTIONS.has(page);
  if (!known) return answer(flex);

  const ctx = await resolve(flex, target);
  if (ctx.error) return answer(flex, ctx.error, true);

  const { chatId, chatType, title } = ctx;
  let settings = await getSettings(chatId, chatType);
  let view = page === "so" || page === "st" ? page : "s";
  let note = "";

  if (page === "on") {
    if (!(settings.delay > 0)) return answer(flex, "Pick a timer first.", true);
    await saveSettings(chatId, { enabled: true });
    note = "Self-destruct is ON";
  } else if (page === "off") {
    await saveSettings(chatId, { enabled: false });
    note = "Self-destruct is OFF";
  } else if (page === "t") {
    const seconds = Number(arg);
    if (!Number.isFinite(seconds) || seconds < 1 || seconds > 365 * 86400) {
      return answer(flex, "Invalid timer.", true);
    }
    await saveSettings(chatId, {
      enabled: true,
      delay: seconds * 1000,
      updated_by: flex.user.id,
      updated_at: Date.now(),
    });
    note = "Timer updated";
  } else if (page === "ty") {
    if (!(arg in TYPE_LABELS)) return answer(flex);
    await saveType(chatId, arg, settings.types[arg] === false);
    view = "st";
  } else if (page === "op") {
    if (!(arg in OPTION_LABELS)) return answer(flex);
    await saveSettings(chatId, { [arg]: !settings[arg] });
    view = "so";
  }

  if (!target && !settings.type) {
    await saveSettings(chatId, { title: flex.chat.title || title, type: chatType, active: true });
  }

  settings = await getSettings(chatId, chatType);
  await show(flex, settingsView(view, settings, title, ctx.target));
  return answer(flex, note);
}
