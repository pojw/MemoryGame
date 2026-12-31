// Game rules and helpers (no React in here)
import shuffleArray from './componets/ArrayShuffel'

export const API_URL = 'https://api.api-onepiece.com/v2/fruits/en'

// goal: fruits to remember in a round. shown: cards on the table at once.
export const MODES = {
  Easy: { goal: 7, shown: 3 },
  Normal: { goal: 10, shown: 4 },
  Hard: { goal: 15, shown: 6 },
  Impossible: { goal: 25, shown: 8 },
}

export const ROUNDS = 3

// Keep in step with --flip in styles.css
export const FLIP_MS = 500

const IMAGE_WAIT_MS = 4000
const BEST_KEY = 'devil-fruit-memory-best-'
const TYPES = ['Paramecia', 'Zoan', 'Logia']

export const wait = (ms) => new Promise((done) => setTimeout(done, ms))

// Japanese names, with "Inu Inu no Mi moderu: Jakkaru" shortened to "Inu Inu no Mi: Jakkaru"
function cardName(text) {
  return text.trim().replace(/,?\s+moderu:?\s+/i, ': ')
}

export async function fetchFruits(signal) {
  const response = await fetch(API_URL, { signal })
  if (!response.ok) throw new Error(`Fruit API answered ${response.status}`)
  const data = await response.json()
  if (!Array.isArray(data)) throw new Error('Fruit API sent something unexpected')

  // Two cards that look the same would make the game unfair, so keep names unique
  // (and skip the one entry that is just called "Fruit")
  const seen = new Set()
  const fruits = []
  for (const { id, name, roman_name, type, filename } of data) {
    const label = cardName(roman_name || name || '')
    if (!TYPES.includes(type) || !label || label === 'Fruit' || seen.has(label)) continue
    seen.add(label)
    fruits.push({ id, name: label, url: filename })
  }
  const needed = Math.max(...Object.values(MODES).map((mode) => mode.goal))
  if (fruits.length < needed) throw new Error('Fruit API sent too few fruits')
  return fruits
}

// Every round of a game gets its own fruits. Ones with a real picture come first.
export function pickRounds(fruits, mode) {
  const { goal } = MODES[mode]
  const pool = shuffleArray(fruits)
  const deck = [...pool.filter((fruit) => fruit.url), ...pool.filter((fruit) => !fruit.url)]
  return Array.from({ length: ROUNDS }, (_, round) => deck.slice(round * goal, (round + 1) * goal))
    .filter((round) => round.length === goal)
}

function loadImage(url) {
  return new Promise((done) => {
    const image = new Image()
    image.onload = image.onerror = done
    image.src = url
  })
}

// Load pictures while the cards are face down, but never hang on a slow one
export function preload(cards) {
  const images = cards.filter((card) => card.url).map((card) => loadImage(card.url))
  return Promise.race([Promise.all(images), wait(IMAGE_WAIT_MS)])
}

export function readBest(mode) {
  try {
    return Number(localStorage.getItem(BEST_KEY + mode)) || 0
  } catch {
    return 0
  }
}

export function saveBest(mode, score) {
  try {
    localStorage.setItem(BEST_KEY + mode, String(score))
  } catch {
    // Storage can be blocked. The game still works without it.
  }
}
