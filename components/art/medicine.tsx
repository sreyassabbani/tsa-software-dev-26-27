import { QuestionArt } from "./question-art"

export function MedicineArt() {
    return (
        <QuestionArt>
            <g transform="rotate(-13 42 47)">
                <rect x="19" y="18" width="46" height="64" rx="8" fill="var(--color-you-edge)" />
                <rect x="19" y="14" width="46" height="64" rx="8" fill="var(--color-you-soft)" />
                <path d="M41 21h2v50h-2z" fill="var(--color-surface)" />
                <g fill="var(--color-you)">
                    <circle cx="32" cy="28" r="6" />
                    <circle cx="52" cy="28" r="6" />
                    <circle cx="32" cy="46" r="6" />
                    <circle cx="52" cy="46" r="6" />
                    <circle cx="32" cy="64" r="6" />
                </g>
                <circle cx="52" cy="64" r="6" fill="var(--color-surface)" />
            </g>
            <g transform="rotate(-37 67 66)">
                <rect x="47" y="58" width="39" height="18" rx="9" fill="var(--color-you-edge)" />
                <rect x="47" y="55" width="39" height="18" rx="9" fill="var(--color-you)" />
                <path d="M67 55v18H56a9 9 0 0 1 0-18z" fill="var(--color-surface)" />
            </g>
        </QuestionArt>
    )
}
