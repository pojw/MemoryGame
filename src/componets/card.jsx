//card layout
import { useState } from "react"

const SHAPES = [
  // round, pear, tall, squat, heart
  "M50 27c21 0 33 14 33 32S69 92 50 92 17 77 17 59s12-32 33-32Z",
  "M50 24c13 0 14 13 18 23 5 11 13 15 13 26 0 13-14 20-31 20s-31-7-31-20c0-11 8-15 13-26 4-10 5-23 18-23Z",
  "M50 24c17 0 25 16 25 35S66 94 50 94 25 78 25 59s8-35 25-35Z",
  "M50 38c8-9 40-8 40 21 0 21-19 31-40 31S10 80 10 59c0-29 32-30 40-21Z",
  "M50 37c9-14 36-10 36 13 0 20-20 32-36 44-16-12-36-24-36-44 0-23 27-27 36-13Z",
]
const SWIRLS = [
  [[36, 52], [59, 47], [48, 73]],
  [[50, 45], [38, 66], [62, 68]],
  [[40, 48], [60, 60], [42, 74]],
]

// Most fruits in the API have no picture, so draw one. The id decides the look,
// which means the same fruit always gets the same drawing.
function DrawnFruit({ id = 0 }) {
  const hue = (id * 137.5) % 360
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 34c-1-10 0-17 4-25" fill="none" stroke="#6b4423" strokeWidth="5" strokeLinecap="round" />
      <path d="M53 24c4-12 13-17 27-15-4 12-13 17-27 15Z" fill="#3f7d4e" />
      <path d={SHAPES[id % SHAPES.length]} fill={`hsl(${hue} 58% 48%)`} />
      <g fill="none" stroke={`hsl(${hue} 70% 82%)`} strokeWidth="4" strokeLinecap="round">
        {SWIRLS[id % SWIRLS.length].map(([x, y]) => (
          <path key={y} d="M-7 3c0-10 14-10 14 0s-10 9-10 2" transform={`translate(${x} ${y})`} />
        ))}
      </g>
    </svg>
  )
}

function FruitArt({ id, url }) {
  const [failed, setFailed] = useState(false)

  if (!url || failed) return <DrawnFruit id={id} />
  return <img src={url} alt="" draggable="false" onError={() => setFailed(true)} />
}

export function CardBack() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <circle cx="50" cy="50" r="27" />
        <circle cx="50" cy="50" r="8" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
          <path key={turn} d="M50 42V10" transform={`rotate(${turn} 50 50)`} />
        ))}
      </g>
    </svg>
  )
}

export default function Card({ id, name, url, faceUp, disabled, wrong, onClick }) {
  return (
    <button
      type="button"
      className={`card${faceUp ? " is-up" : ""}${wrong ? " is-wrong" : ""}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={faceUp ? name : "Face-down card"}
    >
      <span className="card-inner">
        <span className="card-face card-back">
          <CardBack />
        </span>
        <span className="card-face card-front">
          <span className="card-art">
            <FruitArt key={id} id={id} url={url} />
          </span>
          <span className="card-name">{name}</span>
        </span>
      </span>
    </button>
  )
}
