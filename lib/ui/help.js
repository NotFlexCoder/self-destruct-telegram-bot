export const TOPICS = [
  ["start", "🚀 Get started"],
  ["timer", "⏱ Timer"],
  ["single", "🗑 One message"],
  ["types", "🧩 Message types"],
  ["people", "👥 People"],
  ["clean", "🧹 Clean-up"],
  ["channel", "📢 Channels"],
  ["private", "💬 Private chat"],
  ["more", "ℹ️ More"],
];

export const PAGES = {
  start:
    "🚀 <b>Get started in 3 steps</b>\n\n" +
    "<b>1.</b> Add me to your group or channel as an <b>admin</b> with the <b>Delete messages</b> right. Channels also need <b>Post messages</b>.\n\n" +
    "<b>2.</b> Set a timer.\n" +
    "• In a group, send <code>/settime 1h</code>\n" +
    "• In a channel, see the 📢 Channels topic\n\n" +
    "<b>3.</b> Done. Every <b>new</b> message disappears 1 hour after it was sent.\n\n" +
    "<i>Why admin? Telegram only lets admins delete other people's messages, and only admin bots can see every message.</i>",

  timer:
    "⏱ <b>Timer commands</b>\n\n" +
    "<code>/settime 30s</code> — turn ON and delete messages 30 seconds after they are sent\n" +
    "<code>/off</code> — pause. Your timer is remembered\n" +
    "<code>/on</code> — resume with the saved timer\n" +
    "<code>/status</code> — see timer, queue and my permissions\n\n" +
    "<b>Time formats</b>\n" +
    "<code>10s</code> seconds · <code>5min</code> minutes · <code>1hr</code> hours · <code>1d</code> days · <code>1w</code> weeks · <code>1mon</code> months · <code>1y</code> years\n" +
    "Mix them: <code>1h30m</code>\n\n" +
    "<i>Only messages sent after you set the timer are affected. Range: 1 second to 1 year.</i>",

  single:
    "🗑 <b>Control one message</b>\n\n" +
    "Reply to a message, then send:\n" +
    "<code>/destroy 10m</code> — delete that message in 10 minutes (just <code>/destroy</code> deletes it now)\n" +
    "<code>/keep</code> — cancel its deletion so it stays\n\n" +
    "Whole chat:\n" +
    "<code>/purge</code> — delete everything that is waiting, right now\n" +
    "<code>/keepall</code> — cancel every waiting deletion",

  types:
    "🧩 <b>Message types</b>\n\n" +
    "Choose what self-destructs: text, photos, videos, GIFs, audio, voice, round videos, files, stickers, polls, locations, contacts.\n\n" +
    "Send <code>/types</code> and tap a type to switch it ✅ or ❌.\n\n" +
    "<i>Example: turn off Photos and only text disappears.</i>",

  people:
    "👥 <b>Protect people</b> (groups only)\n\n" +
    "Reply to someone's message:\n" +
    "<code>/exempt</code> — their messages never self-destruct\n" +
    "<code>/unexempt</code> — remove that protection\n" +
    "<code>/exempts</code> — list protected people\n\n" +
    "<code>/skipadmins on</code> — never delete any admin's messages",

  clean:
    "🧹 <b>Keep the chat tidy</b>\n\n" +
    "Each one takes <code>on</code> or <code>off</code>:\n" +
    "<code>/deletecmds</code> — my commands vanish after 4 seconds\n" +
    "<code>/cleanbot</code> — my replies vanish after 30 seconds\n" +
    "<code>/cleanservice</code> — hide \"joined\", \"left\" and \"pinned\" notices\n" +
    "<code>/skipadmins</code> — keep admins' messages\n\n" +
    "<code>/options</code> opens these as buttons.",

  channel:
    "📢 <b>Using me in a channel</b>\n\n" +
    "First add me to the channel as admin with <b>Post messages</b> and <b>Delete messages</b>.\n\n" +
    "<b>Easy way (recommended)</b>\n" +
    "1. Open a private chat with me\n" +
    "2. Forward any post from your channel to me, or send <code>/connect @yourchannel</code>\n" +
    "3. Tap the channel in the list and pick a timer\n" +
    "Later: <code>/mychats</code> shows all your channels and groups.\n\n" +
    "<b>Direct way</b>\n" +
    "Post <code>/settime 1h</code> in the channel as an admin. I apply it, reply, and the command post disappears in 4 seconds.\n\n" +
    "<i>Channel commands are accepted from channel admins only, because only admins can post there.</i>",

  private:
    "💬 <b>Private chat — what is it for?</b>\n\n" +
    "<b>1. Control centre.</b> Manage all your groups and channels from here with buttons. No need to type commands inside them. Open <code>/mychats</code>.\n\n" +
    "<b>2. Your own self-destruct chat.</b> Send <code>/settime 1m</code> here and everything you send me disappears after a minute.",

  more:
    "ℹ️ <b>More</b>\n\n" +
    "<code>/stats</code> — how many messages were deleted\n" +
    "<code>/ping</code> — check that I am alive\n" +
    "<code>/connect</code> — add a channel or group to <code>/mychats</code>\n\n" +
    "<b>Good to know</b>\n" +
    "• Only admins can change settings\n" +
    "• Timers above 48 hours are best-effort because Telegram may refuse very old deletions\n" +
    "• Edited messages keep their original deletion time",
};
