import { QuestionArt } from "./question-art"

export function CookingArt() {
    return (
        <QuestionArt>
            <path d="M23 72h10v12H23zm40 0h10v12H63z" fill="var(--color-you-edge)" />
            <rect x="17" y="13" width="62" height="67" rx="9" fill="var(--color-you-edge)" />
            <rect x="17" y="13" width="62" height="61" rx="9" fill="var(--color-you)" />
            <rect x="24" y="20" width="48" height="14" rx="4" fill="var(--color-you-edge)" />
            <g fill="var(--color-surface)">
                <circle cx="32" cy="27" r="3.5" />
                <circle cx="42" cy="27" r="3.5" />
                <rect x="54" y="25" width="12" height="4" rx="2" />
            </g>
            <rect x="24" y="39" width="48" height="28" rx="5" fill="var(--color-you-edge)" />
            <rect x="29" y="45" width="38" height="17" rx="3" fill="var(--color-gold-soft)" />
            <path d="M33 54h30l-3 5H36z" fill="var(--color-gold-edge)" />
            <path d="M38 54a10 6 0 0 1 20 0z" fill="var(--color-gold)" />
        </QuestionArt>
    )
}
