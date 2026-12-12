import { open, denied, chatMeta } from "../ui/ctx.js";
import { saveSettings, OPTION_LABELS } from "../data/settings.js";

export function toggleCommand(key) {
  return async function toggle(flex) {
    const c = await open(flex);
    if (!c.allowed) return denied(c);

    const arg = flex.params.trim().toLowerCase();
    let next = !c.settings[key];
    if (/^(on|yes|true|1|enable)$/.test(arg)) next = true;
    else if (/^(off|no|false|0|disable)$/.test(arg)) next = false;
    else if (arg && arg !== "toggle") {
      return c.reply(`Usage: <code>${flex.command} on</code> or <code>${flex.command} off</code>`);
    }

    await saveSettings(c.chatId, { ...chatMeta(flex), [key]: next });
    return c.reply(`${next ? "✅" : "❌"} <b>${OPTION_LABELS[key]}</b> is now <b>${next ? "ON" : "OFF"}</b>.`);
  };
}
