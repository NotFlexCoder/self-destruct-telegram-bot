const WANTED_UPDATES = [
  "message",
  "channel_post",
  "callback_query",
  "my_chat_member",
];

export async function ensureWebhook() {
  const token = process.env.BOT_TOKEN;
  if (!token) return;

  const api = (method, body) =>
    fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    }).then((res) => res.json());

  const info = (await api("getWebhookInfo")).result ?? {};
  if (!info.url) {
    console.log("[webhook] no webhook is set yet");
    return;
  }

  const current = info.allowed_updates ?? [];
  if (WANTED_UPDATES.every((type) => current.includes(type))) {
    console.log("[webhook] already correct:", info.url);
    return;
  }

  const result = await api("setWebhook", {
    url: info.url,
    secret_token: process.env.WEBHOOK_SECRET,
    allowed_updates: WANTED_UPDATES,
    drop_pending_updates: true,
  });
  console.log("[webhook]", JSON.stringify(result));
}
