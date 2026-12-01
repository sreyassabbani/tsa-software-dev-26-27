import { QuestionArt } from "./question-art"

function Hand({ transform, back = false }: { transform: string; back?: boolean }) {
    return (
        <g transform={transform}>
            <path
                d="M12 29v-9a4 4 0 0 1 8 0v-8a4 4 0 0 1 8 0v4a4 4 0 0 1 8 0v20l3-4a4 4 0 0 1 7 4l-6 12a13 13 0 0 1-12 8h-5a13 13 0 0 1-13-13V29z"
                fill={back ? "var(--color-you-edge)" : "var(--color-you)"}
            />
            <path
                d="M20 20v9m8-13v13"
                stroke="var(--color-you-soft)"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <rect
                x="14"
                y="51"
                width="24"
                height="13"
                rx="3"
                fill={back ? "var(--color-you)" : "var(--color-you-edge)"}
            />
        </g>
    )
}

export function RhythmArt() {
    return (
        <QuestionArt>
            <path
                d="m36 20-4-5m16 1V9m12 11 4-5"
                stroke="var(--color-you)"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <g transform="translate(48 48) scale(.92) translate(-48 -48)">
                <Hand
                    transform="translate(96 0) scale(-1 1) translate(6 20) rotate(33 25 35)"
                    back
                />
                <Hand transform="translate(6 20) rotate(33 25 35)" />
            </g>
        </QuestionArt>
    )
}
