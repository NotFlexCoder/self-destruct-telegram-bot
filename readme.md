# 💣 Self-Destruct Telegram Bot

Deletes messages automatically after a timer you choose. Works in **groups, supergroups, channels and private chats**, and can be hosted on **Vercel** or any always-on server. Built on the FlexGram framework.

## The idea in one minute

1. Add the bot to your chat as an **admin**.
2. Send `/settime 1h`.
3. Every **new** message now disappears 1 hour after it was sent.

Time formats: `10s` · `30sec` · `5min` · `1hr` · `2hrs` · `1d` · `1w` · `1mon` · `1y` · mixed like `1h30m` (1 second to 1 year).

## Help and settings are menus

`/help`, `/settings`, `/types`, `/options`, `/start` and `/mychats` all open **one message with buttons**. Tapping a button **edits that same message** to the next screen, so the chat stays clean and nothing piles up.

## Commands, explained simply

**Timer**

| Command | What it does |
| --- | --- |
| `/settime 1h` | Turns self-destruct on. New messages are deleted 1 hour after being sent |
| `/settime off` or `/off` | Pauses it. The timer is remembered |
| `/on` | Resumes with the saved timer |
| `/status` | Shows timer, how many messages are waiting, and whether I have the right permissions |
| `/settings` | Opens the button panel (timer presets, types, options) |

**One message or the whole chat** (reply to a message for the first two)

| Command | What it does |
| --- | --- |
| `/destroy 10m` | Deletes that message in 10 minutes. Plain `/destroy` deletes it now |
| `/keep` | Cancels the deletion of that message |
| `/purge` | Deletes everything that is waiting, right now |
| `/keepall` | Cancels every waiting deletion |

**Choose what disappears**

| Command | What it does |
| --- | --- |
| `/types` | Switch message types on or off: text, photos, videos, GIFs, audio, voice, round videos, files, stickers, polls, locations, contacts, other |

**People** (groups only)

| Command | What it does |
| --- | --- |
| `/exempt` | Reply to a user. Their messages never self-destruct |
| `/unexempt` | Removes that protection |
| `/exempts` | Lists protected users |

**Keep the chat tidy** (each takes `on` or `off`, `/options` shows them as buttons)

| Command | What it does |
| --- | --- |
| `/skipadmins` | Admins' messages are never deleted |
| `/deletecmds` | My command messages vanish after 4 seconds |
| `/cleanbot` | My replies vanish after 30 seconds |
| `/cleanservice` | Removes "joined", "left" and "pinned" notices |

**Manage from private chat**

| Command | What it does |
| --- | --- |
| `/mychats` | Lists every group and channel you manage. Tap one to change its settings |
| `/connect @channel` | Adds a channel or group to your list |
| forward a channel post to the bot | Same as `/connect` |

**Info:** `/stats`, `/ping`, `/help`, `/start`.
**Bot owner only:** `/botstats`, `/allchats`, `/broadcast <text>`.

Only chat admins can change settings. Anyone can use `/status`, `/stats`, `/ping`, `/help`.

## How to use it in a channel

Channels have no "members sending commands", so there are two ways. First, add the bot as admin with **Post messages** and **Delete messages**.

**Easy way (recommended): control it from private chat**
1. Open a private chat with the bot.
2. Forward any post from your channel to the bot, or send `/connect @yourchannel`.
3. Tap the channel and choose a timer with the buttons.

Later, `/mychats` shows all your channels and groups. You never type a command inside the channel.

**Direct way:** as a channel admin, post `/settime 1h` in the channel. The bot applies it, replies, and the command post disappears after 4 seconds. Channel commands are only accepted from channel posts, which only admins can make.

## What is the private chat for?

1. **Control centre.** Manage all your groups and channels with buttons, without typing commands inside them. This is the main reason to use it.
2. **Your own self-destruct chat.** Send `/settime 1m` to the bot and everything you send it disappears after a minute.

Groups are linked to your list automatically when you run an admin command there or when you add the bot.

## Setup

1. Create a bot with [@BotFather](https://t.me/BotFather).
2. Create a Firebase Realtime Database. Copy its URL and a database secret.
3. Paste `firebase.rules.json` into the Firebase Rules tab (adds the indexes the queue uses).
4. Copy `.env.example` to `.env` and fill it in:

| Variable | Meaning |
| --- | --- |
| `BOT_TOKEN` | From BotFather |
| `WEBHOOK_SECRET` | Any random string of letters, digits, `_` or `-` |
| `WEBHOOK_URL` | Your public HTTPS address, for example `https://my-bot.vercel.app/` |
| `FIREBASE_URL`, `FIREBASE_SECRET` | From Firebase |
| `OWNER_ID` | Your Telegram id (optional, enables owner commands) |
| `HOLD_MS` | Vercel only. How long to keep a request alive to delete short timers on time. Default 20000. Use 8000 if your plan limits functions to 10 seconds |
| `CRON_SECRET` | Vercel only, optional. Lets Vercel Cron call `/sweep` |

5. Run `npm install`, then start the server (`npm start`), or deploy (see below).
6. Run `npm run setup` once. It registers the webhook, the command menus, the default admin rights and the bot description.
7. Add the bot to your chat as admin and send `/settime 1h`.

## Hosting

### Vercel

1. Push this folder to GitHub and import it in Vercel.
2. Add the environment variables above in the Vercel dashboard.
3. Deploy, then run `npm run setup` locally with `WEBHOOK_URL` set to your Vercel address.

`vercel.json` and `api/index.js` are already set up (rewrites, `includeFiles` for the command folders, 60 second max duration).

**How timing works on Vercel.** Serverless functions cannot run a timer between requests, so the bot uses three things together:
- Each incoming message keeps the function alive after it replies (up to `HOLD_MS`) and deletes anything due in that window. Timers up to about 20 seconds are therefore accurate.
- Every incoming update also sweeps anything overdue.
- For longer timers, call `https://your-domain/sweep?key=<WEBHOOK_SECRET>` every minute from a free service such as cron-job.org. That gives roughly one-minute accuracy. The daily Vercel cron in `vercel.json` is only a safety net.

For exact second-level timing on long timers, use an always-on host.

### Always-on server (VPS, Render, Railway, Fly.io, Docker)

Run `npm start`. A 1-second loop deletes due messages, so timing is accurate to about 1 second. A `Dockerfile` is included.

## Project layout

```
main.js                 server and webhook
api/index.js            Vercel entry
vercel.json             Vercel settings
command/
  basic/                start, help, status, stats, ping
  timer/                settime, on, off, settings (+ aliases)
  messages/             destroy, keep, keepall, purge, types
  people/               exempt, unexempt, exempts
  options/              options, skipadmins, deletecmds, cleanbot, cleanservice
  channels/             mychats, connect, forward handler
  owner/                botstats, allchats, broadcast
  system/               ui (handles every button press)
lib/
  engine/               queue, tracking, pipeline, member events, runtime
  data/                 settings and chat links (Firebase)
  telegram/             API helpers, admin checks, connect logic
  ui/                   screens, help text, command helpers
  utils/                time parsing
  commands/             shared command helpers
core/                   FlexGram framework
scripts/setup.js        webhook, menus, rights, description
firebase.rules.json
```

A new command is one file in the right `command/` subfolder; the file name is the command.

## Limits worth knowing

- The bot must be an admin to see and delete messages.
- Telegram decides what a bot may delete. Timers above 48 hours are best-effort.
- Changing the timer affects only new messages. Use `/purge` or `/keepall` for messages already waiting.
- Edited messages keep their original deletion time.

## Changes to the original FlexGram code

- `main.js` now verifies the webhook secret (it was documented but never enforced).
- `core/context.js` understands channel posts, member updates, replies and `/command@botname`.
- `core/loader.js` now loads `__message__` and `__inline__` files.
- `core/firebase.js` fixed trailing-slash cleanup and gained `queryDB`.
- `core/bot.js` gained `deleteMessages`.

Built on [FlexGram](https://github.com/NotFlexCoder/FlexGram) by Flex Coder. MIT License.
