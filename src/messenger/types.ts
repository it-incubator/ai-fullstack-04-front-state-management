export type Message = {
  id: string
  author: 'me' | 'them'
  text: string
  sentAt: string
}

// Chat has no messages count: it is derived from messages while rendering.
export type Chat = {
  id: number
  title: string
}

// Nested: messages live inside the chat.
export type NestedChat = Chat & {
  messages: Message[]
}

// Normalized: every message lives in one flat array and points to its chat.
export type FlatMessage = Message & {
  chatId: number
}

// Dictionary: messages grouped by chat id (key = chat id, value = that chat's messages).
export type MessagesByChatId = Record<number, Message[]>

// Messages-only: no chats list at all, every message repeats the person's name.
export type PersonMessage = Message & {
  person: string
}
