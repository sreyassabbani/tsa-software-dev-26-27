import type { HintNotes } from "./hint-prompt"

export const dinnerHintNotes: HintNotes = {
    situation:
        "Seven friends are choosing where to eat. Each friend has a list of places in order of preference. The student decides how to pick one place from those lists.",
    examples: [
        {
            sentence:
                "the most number of first-place picks / if places tie, then count number of second-place picks",
            hint: 'What should happen if the places are still tied after your "second-place picks"?',
            understood: [
                "the most number of first-place picks",
                "count number of second-place picks"
            ],
            unclear: []
        },
        {
            sentence: "Ask people again until everyone agrees.",
            hint: 'What would tell you "everyone agrees" from the lists your friends already filled in?',
            understood: ["Ask people again"],
            unclear: ["everyone agrees"]
        },
        {
            sentence: "If it's close then do something with the rest of the list.",
            hint: 'How would you know when it\'s "close"?',
            understood: ["the rest of the list"],
            unclear: ["close"]
        }
    ]
}
