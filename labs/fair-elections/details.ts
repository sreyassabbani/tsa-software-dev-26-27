/** What a description can leave out. The engine owns the question asked for each gap. */
export const detailQuestions = {
    "how-to-win": "What do you count on the ballots to decide who wins?",
    points: "How many points does each place on a ballot get?",
    "remove-who": "Which candidate leaves in each round?",
    "stop-when": "When do you stop removing candidates?",
    "nobody-beats-all": "What happens if nobody wins all of their one-on-one matchups?",
    "tie-break": "If two candidates come out even, what decides between them?"
} as const

export type DetailKey = keyof typeof detailQuestions

export const detailKeys = Object.keys(detailQuestions) as readonly DetailKey[]
