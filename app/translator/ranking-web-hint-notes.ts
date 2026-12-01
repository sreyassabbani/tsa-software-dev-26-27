import type { HintNotes } from "./hint-prompt"

export const rankingWebHintNotes: HintNotes = {
    situation:
        "A few web pages match a search and link to one another. The student decides how to rank which page belongs on top.",
    examples: [
        {
            sentence: "Just pick the good pages first.",
            hint: 'How could a computer tell from the links which pages are "good"?',
            understood: [],
            unclear: ["the good pages"]
        },
        {
            sentence: "Links should count, unless someone is cheating.",
            hint: 'What would make a link from a "cheating" page look different here?',
            understood: ["Links should count"],
            unclear: ["cheating"]
        },
        {
            sentence: "Order the pages by how often people read them.",
            hint: "If all you can see are the links between pages, what would you count?",
            understood: ["Order the pages"],
            unclear: ["how often people read them"]
        }
    ]
}
