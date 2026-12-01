import { QuestionArt } from "./question-art"

export function QrCodesArt() {
    return (
        <QuestionArt>
            <path
                d="M29 13h-9a7 7 0 0 0-7 7v9m54-16h9a7 7 0 0 1 7 7v9M13 67v9a7 7 0 0 0 7 7h9m54-16v9a7 7 0 0 1-7 7h-9"
                fill="none"
                stroke="var(--color-you)"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <g transform="rotate(8 48 48)">
                <rect x="23" y="26" width="50" height="50" rx="6" fill="var(--color-you-edge)" />
                <rect x="23" y="22" width="50" height="50" rx="6" fill="var(--color-surface)" />
                <path
                    d="M29 29h14v14H29zm24 0h14v14H53zM29 53h14v14H29zm18-24h3v7h-3zm0 12h3v6h-3zm-18 6h7v3h-7zm11 0h4v3h-4zm13 0h10v4H53zm-6 6h4v7h-4zm4 10h7v4h-7zm12-8h4v12h-4z"
                    fill="var(--color-ink)"
                />
                <path d="M32 32h8v8h-8zm24 0h8v8h-8zM32 56h8v8h-8z" fill="var(--color-surface)" />
                <path d="M34 34h4v4h-4zm24 0h4v4h-4zM34 58h4v4h-4z" fill="var(--color-ink)" />
                <path
                    d="M55 63c-4 1-7-2-6-5s6-4 8-8c2-3 5-4 7-2s1 4 3 6 4 2 4 5c0 5-6 6-9 5-3-2-5-2-7-1z"
                    fill="var(--color-snag)"
                />
            </g>
        </QuestionArt>
    )
}
