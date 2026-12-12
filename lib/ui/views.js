import { secureInput } from "../../core/security.js";
import { formatDuration, shortDuration } from "../utils/time.js";
import { TYPE_LABELS, OPTION_LABELS } from "../data/settings.js";
import { TOPICS, PAGES } from "./help.js";

const PRESETS = [10, 30, 60, 300, 900, 1800, 3600, 21600, 43200, 86400, 604800, 2592000];

const OPTION_HINTS = {
  skip_admins: "Admins' messages are never deleted.",
  delete_cmds: "Command messages vanish after 4 seconds.",
  clean_bot: "My replies vanish after 30 seconds.",
  clean_service: "Join, leave and pin notices are removed.",
};

const tail = (target) => (target == null ? "" : ` c${target}`);
export const cb = (page, target, ...args) =>
  `/ui ${[page, ...args].join(" ")}${tail(target)}`;

function header(settings, title) {
  const on = settings.enabled && settings.delay > 0;
  return (
    `⚙️ <b>Settings</b> — ${secureInput(title || "this chat")}\n\n` +
    `Status: <b>${on ? "🟢 ON" : "🔴 OFF"}</b>\n` +
    `Timer: <b>${settings.delay > 0 ? formatDuration(settings.delay) : "not set"}</b>`
  );
}

export function homeView(me, isPrivate) {
  if (!isPrivate) {
    return {
      text:
        "💣 <b>Self-Destruct Bot</b>\n\nI delete messages automatically after a timer.\nAdmins: send <code>/settime 1h</code> to start.",
      buttons: [
        [
          { text: "⚙️ Settings", command: "/ui s" },
          { text: "📖 Help", command: "/ui h" },
        ],
      ],
    };
  }
  return {
    text:
      "💣 <b>Self-Destruct Bot</b>\n\n" +
      "I delete messages automatically after a timer you choose, in groups, channels and private chats.\n\n" +
      "<b>Quick start</b>\n" +
      "1. Add me to a group or channel as admin\n" +
      "2. Tap <b>Manage my chats</b>\n" +
      "3. Pick a chat and choose a timer",
    buttons: [
      [{ text: "➕ Add to Group", url: `https://t.me/${me.username}?startgroup=true&admin=delete_messages` }],
      [{ text: "📢 Add to Channel", url: `https://t.me/${me.username}?startchannel=true&admin=post_messages+delete_messages` }],
      [{ text: "🗂 Manage my chats", command: "/ui mc" }],
      [{ text: "📖 Help", command: "/ui h" }],
    ],
  };
}

export function helpMenuView(isPrivate) {
  const rows = [];
  for (let i = 0; i < TOPICS.length; i += 2) {
    rows.push(TOPICS.slice(i, i + 2).map(([key, label]) => ({ text: label, command: `/ui h ${key}` })));
  }
  rows.push([{ text: "🏠 Home", command: "/ui home" }]);
  return {
    text: "📖 <b>Help</b>\n\nPick a topic. Everything is explained in simple steps.",
    buttons: rows,
  };
}

export function helpTopicView(key) {
  return {
    text: PAGES[key] ?? PAGES.start,
    buttons: [
      [
        { text: "⬅️ Topics", command: "/ui h" },
        { text: "🏠 Home", command: "/ui home" },
      ],
    ],
  };
}

export function settingsMainView(settings, title, target) {
  const power = settings.enabled
    ? { text: "🔴 Turn OFF", command: cb("off", target) }
    : { text: "🟢 Turn ON", command: cb("on", target) };

  const presets = PRESETS.map((seconds) => ({
    text: `${settings.delay === seconds * 1000 ? "✅ " : ""}${shortDuration(seconds * 1000)}`,
    command: cb("t", target, seconds),
  }));
  const grid = [];
  for (let i = 0; i < presets.length; i += 4) grid.push(presets.slice(i, i + 4));

  const footer = [{ text: "📖 Help", command: "/ui h" }];
  footer.unshift(
    target == null
      ? { text: "✖️ Close", command: "/ui x" }
      : { text: "⬅️ My chats", command: "/ui mc" },
  );

  return {
    text: `${header(settings, title)}\n\nTap a timer, or type <code>/settime 2h30m</code> for a custom one.`,
    buttons: [
      [power],
      ...grid,
      [
        { text: "🧩 Types", command: cb("st", target) },
        { text: "🛠 Options", command: cb("so", target) },
      ],
      footer,
    ],
  };
}

export function settingsTypesView(settings, title, target) {
  const toggles = Object.keys(TYPE_LABELS).map((key) => ({
    text: `${settings.types[key] === false ? "❌" : "✅"} ${TYPE_LABELS[key]}`,
    command: cb("ty", target, key),
  }));
  const rows = [];
  for (let i = 0; i < toggles.length; i += 2) rows.push(toggles.slice(i, i + 2));
  return {
    text: `${header(settings, title)}\n\n🧩 <b>Message types</b>\nOnly ✅ types self-destruct. Tap to switch.`,
    buttons: [...rows, [{ text: "⬅️ Back", command: cb("s", target) }]],
  };
}

export function settingsOptionsView(settings, title, target) {
  const lines = Object.keys(OPTION_LABELS)
    .map((key) => `${settings[key] ? "✅" : "❌"} <b>${OPTION_LABELS[key]}</b>\n<i>${OPTION_HINTS[key]}</i>`)
    .join("\n\n");
  const rows = Object.keys(OPTION_LABELS).map((key) => [
    { text: `${settings[key] ? "✅" : "❌"} ${OPTION_LABELS[key]}`, command: cb("op", target, key) },
  ]);
  return {
    text: `${header(settings, title)}\n\n🛠 <b>Options</b>\n\n${lines}`,
    buttons: [...rows, [{ text: "⬅️ Back", command: cb("s", target) }]],
  };
}

export function myChatsView(rows, selfId) {
  const buttons = [[{ text: "💬 This private chat", command: cb("pick", selfId) }]];
  for (const row of rows) {
    const icon = row.on ? `🟢 ${shortDuration(row.delay)}` : "🔴";
    const kind = row.type === "channel" ? "📢" : "👥";
    buttons.push([
      { text: `${kind} ${icon} ${String(row.title).slice(0, 28)}`, command: cb("pick", row.id) },
    ]);
  }
  buttons.push([
    { text: "➕ How to add a chat", command: "/ui h channel" },
    { text: "🏠 Home", command: "/ui home" },
  ]);
  const empty = rows.length
    ? ""
    : "\n\nNo groups or channels yet. Add me as admin, then forward any message from the chat to me, or send <code>/connect @name</code>.";
  return {
    text: `🗂 <b>My chats</b>\n\nPick the chat you want to manage.${empty}`,
    buttons,
  };
}

export function settingsView(page, settings, title, target) {
  if (page === "st") return settingsTypesView(settings, title, target);
  if (page === "so") return settingsOptionsView(settings, title, target);
  return settingsMainView(settings, title, target);
}
