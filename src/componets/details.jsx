import { ROUNDS } from "../game"

export default function Details({ round, currentScore, highScore }) {
    return (
        <dl className="stats">
            <div><dt>Round</dt><dd>{round + 1}/{ROUNDS}</dd></div>
            <div><dt>Score</dt><dd>{currentScore}</dd></div>
            <div><dt>Highest</dt><dd>{highScore}</dd></div>
        </dl>
    )
}
