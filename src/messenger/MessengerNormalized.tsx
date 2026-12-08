import { useEffect, useState } from 'react'
import { ChatList } from './ChatList'
import { Dialog } from './Dialog'
import { fetchJson, isAbort } from './fetchJson'
import type { Chat, FlatMessage } from './types'
import './Messenger.css'

// State shape: two flat arrays, messages point to their chat via chatId.
// Two requests. Selecting a chat filters the whole messages array.
export function MessengerNormalized() {
  const [chats, setChats] = useState<Chat[]>([])
  const [messages, setMessages] = useState<FlatMessage[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      fetchJson<Chat[]>('/normalized/chats.json', controller.signal),
      fetchJson<FlatMessage[]>('/normalized/messages.json', controller.signal),
    ])
      .then(([chatsData, messagesData]) => {
        setChats(chatsData)
        setMessages(messagesData)
        setSelectedId(chatsData[0]?.id ?? null)
        setLoading(false)
      })
      .catch((e: unknown) => {
        if (isAbort(e)) return
        setError(e instanceof Error ? e.message : 'Failed to load data')
        setLoading(false)
      })

    return () => controller.abort()
  }, [])

  if (loading) return <div className="messenger__status">Loading chats and messages…</div>
  if (error) return <div className="messenger__status">Error: {error}</div>

  const selected = chats.find((c) => c.id === selectedId)
  const selectedMessages = messages.filter((m) => m.chatId === selectedId)

  return (
    <div className="messenger">
      <ChatList
        chats={chats}
        selectedId={selectedId}
        // Messages are in one flat array: every chat scans all of them on every render.
        getMessagesCount={(chatId) => messages.filter((m) => m.chatId === chatId).length}
        onSelect={setSelectedId}
      />
      <Dialog chat={selected} messages={selectedMessages} />
    </div>
  )
}
