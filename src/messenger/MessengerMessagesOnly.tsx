import { useEffect, useState } from 'react'
import { ChatList } from './ChatList'
import { Dialog } from './Dialog'
import { fetchJson, isAbort } from './fetchJson'
import type { Chat, PersonMessage } from './types'
import './Messenger.css'

// State shape: ONE array of messages, person names are duplicated in every message.
// One request. Chats do not exist in the data: we derive unique chats from messages
// on every render (not memoized on purpose, to show the cost of inconvenient data).
export function MessengerMessagesOnly() {
  const [messages, setMessages] = useState<PersonMessage[]>([])
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    fetchJson<PersonMessage[]>('/messages-only/messages.json', controller.signal)
      .then((data) => {
        setMessages(data)
        // Select the person of the first message (= the first chat).
        setSelectedPerson(data[0]?.person ?? null)
        setLoading(false)
      })
      .catch((e: unknown) => {
        if (isAbort(e)) return
        setError(e instanceof Error ? e.message : 'Failed to load messages')
        setLoading(false)
      })

    return () => controller.abort()
  }, [])

  if (loading) return <div className="messenger__status">Loading messages…</div>
  if (error) return <div className="messenger__status">Error: {error}</div>

  // Group messages by person: one pass, a Map keeps first-appearance order.
  const messagesByPerson = new Map<string, PersonMessage[]>()
  for (const m of messages) {
    const personMessages = messagesByPerson.get(m.person)
    if (personMessages) personMessages.push(m)
    else messagesByPerson.set(m.person, [m])
  }

  // Unique chats = unique persons. ChatList needs a numeric id, so use the position.
  const chats: Chat[] = [...messagesByPerson.keys()].map((person, i) => ({
    id: i + 1,
    title: person,
  }))

  const selected = chats.find((c) => c.title === selectedPerson)
  const selectedMessages = selected ? (messagesByPerson.get(selected.title) ?? []) : []

  return (
    <div className="messenger">
      <ChatList
        chats={chats}
        selectedId={selected?.id ?? null}
        getMessagesCount={(chatId) => messagesByPerson.get(chats[chatId - 1].title)?.length ?? 0}
        onSelect={(chatId) => setSelectedPerson(chats[chatId - 1].title)}
      />
      <Dialog chat={selected} messages={selectedMessages} />
    </div>
  )
}
