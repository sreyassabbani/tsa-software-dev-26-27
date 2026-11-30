/** What a description can leave out. The engine owns the question asked for each gap. */
export const detailQuestions = {
    "how-to-win": "What should we count on each friend’s list?",
    points: "How many points should each choice get?",
    "remove-who": "Which place should we cross out each time?",
    "stop-when": "When should we stop crossing out places?",
    "nobody-beats-all":
        "What if every place loses to at least one other place? How should we pick then?",
    "tie-break": "If places tie for the win, how should we choose?"
} as const

export type DetailKey = keyof typeof detailQuestions

export const detailKeys = Object.keys(detailQuestions) as readonly DetailKey[]
