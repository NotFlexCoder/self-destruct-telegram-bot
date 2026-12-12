import { open } from "../../lib/ui/ctx.js";

export default async function ping(flex) {
  const c = await open(flex, { admin: false });
  const sent = flex.raw?.date ? flex.raw.date * 1000 : Date.now();
  const lag = Math.max(0, Date.now() - sent);
  return c.reply(`🏓 Pong! Update delay: <b>${lag} ms</b>`);
}
