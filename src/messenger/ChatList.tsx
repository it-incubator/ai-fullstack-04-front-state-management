import type { Chat } from './types'

type Props = {
  chats: Chat[]
  selectedId: number | null
  // Computed during render for every visible chat.
  getMessagesCount: (chatId: number) => number
  onSelect: (id: number) => void
}

export function ChatList({ chats, selectedId, getMessagesCount, onSelect }: Props) {
  return (
    <aside className="messenger__chats">
      <div className="messenger__chats-header">Chats ({chats.length})</div>
      <ul className="messenger__chat-list">
        {chats.map((chat) => (
          <li key={chat.id}>
            <button
              type="button"
              className={
                'messenger__chat' + (chat.id === selectedId ? ' messenger__chat--active' : '')
              }
              onClick={() => onSelect(chat.id)}
            >
              <span className="messenger__chat-title">
                {chat.title}
                <span className="messenger__count">{getMessagesCount(chat.id)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
