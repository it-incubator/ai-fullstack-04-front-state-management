import { useEffect, useState } from 'react'
import { ChatList } from './ChatList'
import { Dialog } from './Dialog'
import { fetchJson, isAbort } from './fetchJson'
import type { Chat, MessagesByChatId } from './types'
import './Messenger.css'

// State shape: chats array + dictionary { [chatId]: Message[] }.
// Two requests. Count and selected messages are O(1) key lookups, no scanning.
export function MessengerDictionary() {
  const [chats, setChats] = useState<Chat[]>([])
  const [messagesByChatId, setMessagesByChatId] = useState<MessagesByChatId>({})
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      fetchJson<Chat[]>('/dictionary/chats.json', controller.signal),
      fetchJson<MessagesByChatId>('/dictionary/messages.json', controller.signal),
    ])
      .then(([chatsData, messagesData]) => {
        setChats(chatsData)
        setMessagesByChatId(messagesData)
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
  const selectedMessages = (selectedId !== null && messagesByChatId[selectedId]) || []

  return (
    <div className="messenger">
      <ChatList
        chats={chats}
        selectedId={selectedId}
        // Key lookup: no scanning of other chats' messages.
        getMessagesCount={(chatId) => messagesByChatId[chatId]?.length ?? 0}
        onSelect={setSelectedId}
      />
      <Dialog chat={selected} messages={selectedMessages} />
    </div>
  )
}
