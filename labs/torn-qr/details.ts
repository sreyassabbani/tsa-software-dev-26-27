/** What a description can leave out. The engine owns the question asked for each gap. */
export const qrDetailQuestions = {
    "what-to-send":
        "What do you send when your message is 1011? Say where each 1 or 0 comes from.",
    "repeat-count": "How many times do you send it?",
    "repeat-order": "Do you repeat each bit right away, or finish all 4 and then start again?",
    "which-bits": "Which of your 4 bits does your extra bit depend on?",
    "bit-meaning": "When is your extra bit a 1, and when is it a 0?"
} as const

export type QrDetailKey = keyof typeof qrDetailQuestions

export const qrDetailKeys = Object.keys(qrDetailQuestions) as readonly QrDetailKey[]
