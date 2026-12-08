import type { Chat, Message } from './types'

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

type Props = {
  chat: Chat | undefined
  messages: Message[]
}

export function Dialog({ chat, messages }: Props) {
  if (!chat) {
    return (
      <section className="messenger__dialog">
        <div className="messenger__status">Select a chat</div>
      </section>
    )
  }

  return (
    <section className="messenger__dialog">
      <header className="messenger__dialog-header">
        {chat.title}
        <span className="messenger__count">{messages.length} messages</span>
      </header>
      <ul className="messenger__messages" key={chat.id}>
        {messages.map((m) => (
          <li key={m.id} className={'messenger__message messenger__message--' + m.author}>
            <p>{m.text}</p>
            <time dateTime={m.sentAt}>{formatTime(m.sentAt)}</time>
          </li>
        ))}
      </ul>
    </section>
  )
}
