//Main Page
import { useEffect, useRef, useState } from "react"
import Card, { CardBack } from "./card"
import Details from "./details"
import Options from "./options"
import randomizer from "./randomizer"
import { FLIP_MS, MODES, fetchFruits, pickRounds, preload, readBest, saveBest, wait } from "../game"

const blankCards = (mode) => Array.from({ length: MODES[mode].shown }, () => ({}))

// phase: loading | error | ready | dealing | playing | wrong | cleared | lost | won
// Cards are only face up while "playing" or "wrong". Every other phase hides them.
export default function CharacterList() {
  const [fruits, setFruits] = useState([])
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState("loading")
  const [mode, setMode] = useState("Easy")
  const [rounds, setRounds] = useState([])
  const [round, setRound] = useState(0)
  const [cards, setCards] = useState(() => blankCards("Easy"))
  const [clicked, setClicked] = useState([])
  const [currentScore, setCurrentScore] = useState(0)
  const [highScore, setHighScore] = useState(() => readBest("Easy"))
  const [repeat, setRepeat] = useState(null)
  // Goes up whenever something new starts, so an older deal knows it was replaced
  const turn = useRef(0)

  useEffect(() => () => { turn.current++ }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchFruits(controller.signal)
      .then((data) => {
        setFruits(data)
        setPhase("ready")
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        console.error("Error fetching fruits", error)
        setPhase("error")
      })
    return () => controller.abort()
  }, [attempt])

  // Turn everything face down, swap the cards while nobody can see, then turn them back up
  async function deal(nextCards) {
    const mine = ++turn.current
    setPhase("dealing")
    await wait(FLIP_MS)
    if (turn.current !== mine) return
    setCards(nextCards)
    await preload(nextCards)
    if (turn.current !== mine) return
    setPhase("playing")
  }

  function startRound(gameRounds, nextRound, gameMode) {
    setRound(nextRound)
    setClicked([])
    setRepeat(null)
    deal(randomizer(gameRounds[nextRound], [], MODES[gameMode].shown))
  }

  function startGame(gameMode = mode) {
    const gameRounds = pickRounds(fruits, gameMode)
    setMode(gameMode)
    setHighScore(readBest(gameMode))
    setCurrentScore(0)
    setRounds(gameRounds)
    startRound(gameRounds, 0, gameMode)
  }

  function handlePanel() {
    if (phase === "error") {
      setPhase("loading")
      setAttempt(attempt + 1)
    } else if (phase === "cleared") startRound(rounds, round + 1, mode)
    else startGame()
  }

  async function handleClickCard(fruit) {
    if (phase !== "playing") return

    if (clicked.includes(fruit.id)) {
      const mine = ++turn.current
      setRepeat(fruit)
      setPhase("wrong")
      await wait(900)
      if (turn.current === mine) setPhase("lost")
      return
    }

    const nextClicked = [...clicked, fruit.id]
    const nextScore = currentScore + 1
    setClicked(nextClicked)
    setCurrentScore(nextScore)
    if (nextScore > highScore) {
      setHighScore(nextScore)
      saveBest(mode, nextScore)
    }

    const nextCards = randomizer(rounds[round], nextClicked, MODES[mode].shown)
    if (nextCards.length > 0) deal(nextCards)
    else setPhase(round + 1 < rounds.length ? "cleared" : "won")
  }

  const { goal } = MODES[mode]
  const faceUp = phase === "playing" || phase === "wrong"

  const panel = {
    error: {
      title: "Lost at sea",
      text: "The devil fruits could not be loaded. Check your connection and try again.",
      action: "Try again",
    },
    ready: {
      title: "Ready to set sail?",
      text: "Pick a fruit you have not picked before. The cards flip and change after every pick, so remember what you took.",
      action: "Start game",
    },
    cleared: {
      title: `Round ${round + 1} cleared`,
      text: `Next up: ${goal} new fruits to remember.`,
      action: "Next round",
    },
    lost: {
      title: "Overboard!",
      text: `You already picked ${repeat?.name}. Final score: ${currentScore}.`,
      action: "Play again",
    },
    won: {
      title: "King of the Pirates!",
      text: `You cleared every round on ${mode} with a perfect ${currentScore}.`,
      action: "Play again",
    },
  }[phase]

  return (
    <div className="game">
      <header>
        <h1>Devil Fruit Memory</h1>
        <Details round={round} currentScore={currentScore} highScore={highScore} />
      </header>

      <main>
        <div className="round-info">
          <h2>{mode}</h2>
          <p>{clicked.length} of {goal} picked</p>
        </div>

        <div className="table">
          <div
            className={`board${phase === "loading" || phase === "dealing" ? " is-busy" : ""}`}
            data-size={cards.length}
          >
            {cards.map((fruit, slot) => (
              <Card
                key={slot}
                id={fruit.id}
                name={fruit.name}
                url={fruit.url}
                faceUp={faceUp}
                wrong={phase === "wrong" && fruit.id === repeat?.id}
                disabled={phase !== "playing"}
                onClick={() => handleClickCard(fruit)}
              />
            ))}
          </div>

          {phase === "loading" && (
            <p className="loading" role="status">
              <span className="spinner"><CardBack /></span>
              Loading devil fruits…
            </p>
          )}
          {panel && (
            <section className="panel" role="dialog" aria-labelledby="panel-title">
              <h3 id="panel-title">{panel.title}</h3>
              <p>{panel.text}</p>
              <button type="button" autoFocus onClick={handlePanel}>{panel.action}</button>
            </section>
          )}
        </div>

        <Options
          mode={mode}
          disabled={fruits.length === 0}
          onMode={startGame}
          onRestart={() => startGame()}
        />
      </main>
    </div>
  )
}
