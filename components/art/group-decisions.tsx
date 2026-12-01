import { QuestionArt } from "./question-art"

export function GroupDecisionsArt() {
    return (
        <QuestionArt>
            <g fill="var(--color-you-edge)">
                <rect x="37" y="10" width="22" height="22" rx="7" />
                <rect x="11" y="54" width="22" height="22" rx="7" transform="rotate(42 22 65)" />
                <rect x="63" y="54" width="22" height="22" rx="7" transform="rotate(-42 74 65)" />
                <circle cx="48" cy="51" r="31" />
            </g>
            <circle cx="48" cy="46" r="31" fill="var(--color-you)" />
            <circle cx="48" cy="46" r="21" fill="var(--color-surface)" />
            <circle cx="48" cy="46" r="17" fill="var(--color-you-soft)" />
            <path d="M35 36q13-12 28 2L46 61z" fill="var(--color-gold)" />
            <path d="M35 36q13-12 28 2l-3 4q-11-9-23-1z" fill="var(--color-gold-edge)" />
            <g fill="var(--color-ink)">
                <circle cx="45" cy="43" r="2" />
                <circle cx="53" cy="43" r="1.8" />
                <circle cx="47" cy="50" r="1.8" />
            </g>
        </QuestionArt>
    )
}
