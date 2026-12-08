// Deterministic generator: same output on every run (seeded PRNG, fixed base date).
// Usage: pnpm generate:chats
// Writes the same data in two shapes:
//   public/nested/chats.json          chats with messages nested inside (1 request)
//   public/normalized/chats.json      chats only, no messages (request 1)
//   public/normalized/messages.json   flat array of all messages with chatId (request 2)
//   public/dictionary/chats.json      chats only, no messages (request 1)
//   public/dictionary/messages.json   { [chatId]: Message[] } object (request 2)
//   public/messages-only/messages.json  ONE flat array of messages sorted by time; each message
//                                      repeats the person's name, there is no chats list (1 request)
// No precomputed counts: the UI derives the message count of each chat while rendering.
import { mkdirSync, writeFileSync } from 'node:fs'

const CHATS = 1000
const MESSAGES_PER_CHAT = 100
const SEED = 20260101
const BASE_TIME = Date.UTC(2026, 0, 1, 9, 0, 0)

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(SEED)
const int = (n) => Math.floor(rand() * n)
const pick = (arr) => arr[int(arr.length)]

const firstNames = ['Alex', 'Maria', 'John', 'Olga', 'Ivan', 'Anna', 'Peter', 'Elena', 'Dmitry', 'Sophie', 'Lucas', 'Emma', 'Noah', 'Mia', 'Leo', 'Nina', 'Oscar', 'Vera', 'Max', 'Lena', 'Adam', 'Bella', 'Carl', 'Dina', 'Egor', 'Fiona', 'Gleb', 'Hanna', 'Igor', 'Julia', 'Kirill', 'Lara', 'Mark', 'Nora', 'Oleg', 'Paula', 'Roman', 'Sara', 'Timur', 'Ula']
const lastNames = ['Smith', 'Ivanov', 'Brown', 'Petrova', 'Garcia', 'Kim', 'Novak', 'Muller', 'Rossi', 'Sokolov', 'Weber', 'Silva', 'Chen', 'Dubois', 'Berg', 'Adams', 'Baker', 'Clark', 'Davis', 'Evans', 'Fisher', 'Grant', 'Hughes', 'Irwin', 'Jones', 'Klein', 'Lopez', 'Moore', 'Nash', 'Owens', 'Price', 'Quinn', 'Reed', 'Stone', 'Turner', 'Upton', 'Vance', 'Wells', 'Young', 'Zimmer']
const openers = ['Hey', 'Hi', 'Quick question:', 'By the way,', 'Just checking:', 'Thanks,', 'Okay,', 'Also,', 'Btw,', 'Good news:']
const subjects = ['the build', 'the meeting', 'the report', 'the design', 'the deploy', 'the invoice', 'the release', 'the demo', 'the schedule', 'the review']
const predicates = ['is ready', 'is delayed', 'needs a look', 'was moved to tomorrow', 'looks good to me', 'failed again', 'is almost done', 'got approved', 'was updated', 'is blocked']
const endings = ['.', '!', ' :)', '?', ' — let me know.', ', ok?']

const sentence = () => `${pick(openers)} ${pick(subjects)} ${pick(predicates)}${pick(endings)}`

const usedTitles = new Set()
const nestedChats = []
const flatMessages = []
const feed = []
for (let c = 0; c < CHATS; c++) {
  // Person names must be unique: in the messages-only scenario the name is the only chat identity.
  let title
  do {
    title = `${pick(firstNames)} ${pick(lastNames)}`
  } while (usedTitles.has(title))
  usedTitles.add(title)
  let time = BASE_TIME + c * 60_000
  const messages = []
  for (let m = 0; m < MESSAGES_PER_CHAT; m++) {
    time += (1 + int(30)) * 60_000
    const sentences = 1 + int(3)
    messages.push({
      id: `${c + 1}-${m + 1}`,
      author: rand() < 0.5 ? 'me' : 'them',
      text: Array.from({ length: sentences }, sentence).join(' '),
      sentAt: new Date(time).toISOString(),
    })
    flatMessages.push({ ...messages[m], chatId: c + 1 })
    feed.push({ ...messages[m], person: title })
  }
  nestedChats.push({ id: c + 1, title, messages })
}

const normalizedChats = nestedChats.map(({ messages: _messages, ...chat }) => chat)

mkdirSync('public/nested', { recursive: true })
mkdirSync('public/normalized', { recursive: true })
mkdirSync('public/dictionary', { recursive: true })
writeFileSync('public/nested/chats.json', JSON.stringify(nestedChats))
writeFileSync('public/normalized/chats.json', JSON.stringify(normalizedChats))
writeFileSync('public/normalized/messages.json', JSON.stringify(flatMessages))
const messagesByChatId = Object.fromEntries(nestedChats.map((chat) => [chat.id, chat.messages]))
writeFileSync('public/dictionary/chats.json', JSON.stringify(normalizedChats))
writeFileSync('public/dictionary/messages.json', JSON.stringify(messagesByChatId))
feed.sort((a, b) => (a.sentAt < b.sentAt ? -1 : a.sentAt > b.sentAt ? 1 : a.id < b.id ? -1 : 1))
mkdirSync('public/messages-only', { recursive: true })
writeFileSync('public/messages-only/messages.json', JSON.stringify(feed))
console.log(`Wrote nested + normalized + dictionary + messages-only data: ${CHATS} chats x ${MESSAGES_PER_CHAT} messages`)
