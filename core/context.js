const UPDATE_TYPES = [
  "message",
  "edited_message",
  "channel_post",
  "edited_channel_post",
  "callback_query",
  "inline_query",
  "my_chat_member",
  "chat_member",
];

export function createContext(body, header = {}) {
  const updateType = UPDATE_TYPES.find((key) => key in body) ?? "unknown";
  const msg =
    body.message ||
    body.edited_message ||
    body.channel_post ||
    body.edited_channel_post ||
    {};
  const callback = body.callback_query || {};
  const cbMsg = callback.message || {};
  const inline = body.inline_query || {};
  const member = body.my_chat_member || body.chat_member || {};
  const from = msg.from || callback.from || inline.from || member.from || {};
  const chatData = msg.chat || cbMsg.chat || member.chat || {};
  const senderChat = msg.sender_chat || null;
  const text = msg.text || callback.data || inline.query || "";
  const head = text.startsWith("/") ? text.split(/\s/)[0] : null;
  const [rawCommand, commandTarget] = head ? head.split("@") : [null, null];
  const command = rawCommand ? rawCommand.toLowerCase() : null;
  const params = text.replace(/^\S+\s*/, "");
  const incoming_message_id = msg.message_id || cbMsg.message_id || null;
  const isCallback = !!callback.id;
  const callbackMessageHasMedia =
    isCallback &&
    !!(
      cbMsg.photo ||
      cbMsg.video ||
      cbMsg.document ||
      cbMsg.animation ||
      cbMsg.audio ||
      cbMsg.voice ||
      cbMsg.sticker
    );

  return {
    updateType,
    raw: msg,
    user: {
      id: from.id ?? senderChat?.id ?? chatData.id,
      telegramid: `${from.id ?? senderChat?.id ?? chatData.id}`,
      first_name: from.first_name ?? "",
      last_name: from.last_name ?? "",
      username: from.username ?? "",
      language_code: from.language_code ?? "en",
      chatid: chatData.id,
      created_at: new Date(),
    },
    chat: {
      id: chatData.id,
      chat_type: chatData.type,
      title: chatData.title ?? chatData.first_name ?? "",
      username: chatData.username ?? "",
    },
    senderChatId: senderChat?.id ?? null,
    replyTo: msg.reply_to_message ?? null,
    memberUpdate: body.my_chat_member ?? null,
    message: text,
    message_id: incoming_message_id,
    reply_to_message_id: incoming_message_id,
    command,
    commandTarget: commandTarget ?? null,
    params,
    isCallback,
    callbackData: callback.data ?? null,
    callbackQueryId: callback.id ?? null,
    callbackMessageHasMedia,
    isInlineQuery: !!inline.id,
    inlineQuery: inline.query ?? null,
    inlineQueryId: inline.id ?? null,
    request: {
      body,
      headers: header,
      method: "POST",
      data: callback.data,
      text,
      caption: msg.caption,
      entities: msg.entities,
      photo: msg.photo,
      video: msg.video,
      audio: msg.audio,
      document: msg.document,
      sticker: msg.sticker,
      location: msg.location,
      contact: msg.contact,
      voice: msg.voice,
      animation: msg.animation,
      game: msg.game,
      poll: msg.poll,
      venue: msg.venue,
      message: isCallback ? { message_id: cbMsg.message_id } : null,
      from: callback.from
        ? {
            id: callback.from.id,
            username: callback.from.username,
            first_name: callback.from.first_name,
            last_name: callback.from.last_name,
          }
        : null,
    },
  };
}
