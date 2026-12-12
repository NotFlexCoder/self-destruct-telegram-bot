import "dotenv/config";

const token = process.env.BOT_TOKEN;
const secret = process.env.WEBHOOK_SECRET;
const url = process.env.WEBHOOK_URL;

if (!token) {
  console.error("BOT_TOKEN is missing in .env");
  process.exit(1);
}

async function call(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(`${data.ok ? "OK  " : "FAIL"} ${method}${data.ok ? "" : ` - ${data.description}`}`);
  return data;
}

const basic = [
  { command: "start", description: "Start the bot" },
  { command: "help", description: "Show all commands" },
  { command: "status", description: "Show the current timer" },
  { command: "stats", description: "Show chat statistics" },
];

const privateMenu = [
  { command: "start", description: "Start the bot" },
  { command: "mychats", description: "Manage your groups and channels" },
  { command: "connect", description: "Connect a channel or group" },
  { command: "settime", description: "Self-destruct this private chat" },
  { command: "off", description: "Turn self-destruct off" },
  { command: "help", description: "Simple guide" },
];

const admin = [
  { command: "settime", description: "Set the timer, e.g. /settime 1h" },
  { command: "on", description: "Turn self-destruct on" },
  { command: "off", description: "Turn self-destruct off" },
  { command: "settings", description: "Open the control panel" },
  { command: "destroy", description: "Reply to a message to delete it later" },
  { command: "keep", description: "Reply to a message to keep it" },
  { command: "purge", description: "Delete all queued messages now" },
  { command: "keepall", description: "Cancel all queued deletions" },
  { command: "types", description: "Choose message types" },
  { command: "options", description: "Extra options" },
  { command: "exempt", description: "Reply to a user to protect them" },
  { command: "unexempt", description: "Remove a user's protection" },
  { command: "exempts", description: "List exempt users" },
  ...basic,
];

if (url) {
  await call("setWebhook", {
    url,
    secret_token: secret,
    allowed_updates: ["message", "channel_post", "callback_query", "my_chat_member"],
    max_connections: 40,
  });
} else {
  console.log("SKIP setWebhook - WEBHOOK_URL is not set");
}

await call("setMyCommands", { commands: basic });
await call("setMyCommands", {
  commands: privateMenu,
  scope: { type: "all_private_chats" },
});
await call("setMyCommands", { commands: admin, scope: { type: "all_chat_administrators" } });
await call("setMyDefaultAdministratorRights", {
  rights: { can_manage_chat: true, can_delete_messages: true },
  for_channels: false,
});
await call("setMyDefaultAdministratorRights", {
  rights: { can_manage_chat: true, can_delete_messages: true, can_post_messages: true },
  for_channels: true,
});
await call("setMyShortDescription", {
  short_description: "Auto-delete messages in groups, channels and chats after a timer you choose.",
});
await call("setMyDescription", {
  description:
    "Self-Destruct Bot deletes messages automatically after a timer. Add me as an admin with Delete messages, then send /settime 1h. Supports seconds, minutes, hours, days, weeks and months.",
});
