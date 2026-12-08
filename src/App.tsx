import { useState } from 'react'
import { MessengerMessagesOnly } from './messenger/MessengerMessagesOnly'
import { MessengerNested } from './messenger/MessengerNested'
import { MessengerDictionary } from './messenger/MessengerDictionary'
import { MessengerNormalized } from './messenger/MessengerNormalized'

type Version = 'nested' | 'normalized' | 'dictionary' | 'messages-only'

function App() {
  const [version, setVersion] = useState<Version>('nested')

  return (
    <>
      <div className="messenger-switch">
        <button type="button" aria-pressed={version === 'nested'} onClick={() => setVersion('nested')}>
          Nested (1 fetch)
        </button>
        <button
          type="button"
          aria-pressed={version === 'normalized'}
          onClick={() => setVersion('normalized')}
        >
          Normalized (2 fetches)
        </button>
        <button
          type="button"
          aria-pressed={version === 'dictionary'}
          onClick={() => setVersion('dictionary')}
        >
          Dictionary (2 fetches)
        </button>
        <button
          type="button"
          aria-pressed={version === 'messages-only'}
          onClick={() => setVersion('messages-only')}
        >
          Messages only (1 fetch)
        </button>
      </div>
      {version === 'nested' && <MessengerNested />}
      {version === 'normalized' && <MessengerNormalized />}
      {version === 'dictionary' && <MessengerDictionary />}
      {version === 'messages-only' && <MessengerMessagesOnly />}
    </>
  )
}

export default App
