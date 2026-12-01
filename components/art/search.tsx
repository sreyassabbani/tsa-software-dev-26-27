import { QuestionArt } from "./question-art"

export function SearchArt() {
    return (
        <QuestionArt>
            <rect x="24" y="13" width="50" height="39" rx="6" fill="var(--color-you-edge)" />
            <rect x="18" y="20" width="50" height="39" rx="6" fill="var(--color-you)" />
            <rect x="12" y="27" width="50" height="39" rx="6" fill="var(--color-you-edge)" />
            <path d="M12 38h50v18a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z" fill="var(--color-surface)" />
            <g fill="var(--color-surface)">
                <circle cx="19" cy="33" r="1.5" />
                <circle cx="24" cy="33" r="1.5" />
            </g>
            <path d="M19 44h24v3H19zm0 7h17v3H19z" fill="var(--color-you)" />
            <path
                d="m68 67 12 12"
                stroke="var(--color-you-edge)"
                strokeWidth="9"
                strokeLinecap="round"
            />
            <circle cx="59" cy="57" r="18" fill="var(--color-you)" />
            <circle cx="59" cy="57" r="12" fill="var(--color-you-soft)" />
            <path
                d="M53 56a7 7 0 0 1 6-5"
                fill="none"
                stroke="var(--color-surface)"
                strokeWidth="3"
                strokeLinecap="round"
            />
        </QuestionArt>
    )
}
