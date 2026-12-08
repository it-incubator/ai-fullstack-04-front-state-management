import { useEffect, useState } from 'react'
import { ChatList } from './ChatList'
import { Dialog } from './Dialog'
import { fetchJson, isAbort } from './fetchJson'
import type { NestedChat } from './types'
import './Messenger.css'

// State shape: one array, every chat holds its messages inside.
// One request. Selecting a chat is a lookup of an already-nested array.
export function MessengerNested() {
  const [chats, setChats] = useState<NestedChat[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    fetchJson<NestedChat[]>('/nested/chats.json', controller.signal)
      .then((data) => {
        setChats(data)
        setSelectedId(data[0]?.id ?? null)
        setLoading(false)
      })
      .catch((e: unknown) => {
        if (isAbort(e)) return
        setError(e instanceof Error ? e.message : 'Failed to load chats')
        setLoading(false)
      })

    return () => controller.abort()
  }, [])

  if (loading) return <div className="messenger__status">Loading chats…</div>
  if (error) return <div className="messenger__status">Error: {error}</div>

  const selected = chats.find((c) => c.id === selectedId)

  return (
    <div className="messenger">
      <ChatList
        chats={chats}
        selectedId={selectedId}
        // Messages are inside the chat: counting is just reading the array length.
        getMessagesCount={(chatId) => chats.find((c) => c.id === chatId)?.messages.length ?? 0}
        onSelect={setSelectedId}
      />
      <Dialog chat={selected} messages={selected?.messages ?? []} />
    </div>
  )
}
