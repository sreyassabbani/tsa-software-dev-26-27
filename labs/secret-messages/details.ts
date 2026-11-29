/** What a description can leave out. The engine owns the question asked for each gap. */
export const detailQuestions = {
    "what-happens": "What happens to the letter E?",
    "shift-amount": "How many places does a letter move?",
    "each-amount": "Different how? Your friend has to know how far each letter moves.",
    keyword: "Which word does your friend use?",
    "which-position": "Do you count a letter’s place in the whole message, or in its own word?",
    "column-count": "How many letters go in each row?",
    "decoy-spacing": "How many message letters come between two extra ones?",
    "decoy-letters": "Which extra letters do you add?",
    "letters-table": "Which letter turns into which?"
} as const

export type DetailKey = keyof typeof detailQuestions

export const detailKeys = Object.keys(detailQuestions) as readonly DetailKey[]
