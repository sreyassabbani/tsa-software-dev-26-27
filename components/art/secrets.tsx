import { QuestionArt } from "./question-art"

export function SecretsArt() {
    return (
        <QuestionArt>
            <g transform="rotate(-12 48 48)">
                <path d="M17 42 44 19a6 6 0 0 1 8 0l27 23v31H17z" fill="var(--color-you-edge)" />
                <rect x="28" y="16" width="40" height="42" rx="4" fill="var(--color-surface)" />
                <path d="M36 28h24v3H36zm0 8h17v3H36z" fill="var(--color-you)" />
                <rect x="17" y="42" width="62" height="38" rx="5" fill="var(--color-you-edge)" />
                <path
                    d="M17 45v26a5 5 0 0 0 5 5h52a5 5 0 0 0 5-5V45L48 64z"
                    fill="var(--color-you)"
                />
                <path
                    d="m19 74 22-16 7 4 7-4 22 16a5 5 0 0 1-3 2H22a5 5 0 0 1-3-2Z"
                    fill="var(--color-you-soft)"
                />
                <circle cx="48" cy="61" r="6" fill="var(--color-you-edge)" />
            </g>
        </QuestionArt>
    )
}
