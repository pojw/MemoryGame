import { MODES } from "../game"

export default function Options({ mode, disabled, onMode, onRestart }) {
    return (
        <div className="options" role="group" aria-label="Difficulty">
            {Object.keys(MODES).map((setting) => (
                <button
                    type="button"
                    key={setting}
                    aria-pressed={setting === mode}
                    disabled={disabled}
                    onClick={() => onMode(setting)}
                >
                    {setting}
                </button>
            ))}
            <button type="button" className="restart" disabled={disabled} onClick={onRestart}>Restart</button>
        </div>
    )
}
