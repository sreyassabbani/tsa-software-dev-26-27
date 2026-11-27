export const publicCard = { author: "Jules", badge: "☄" } as const
export const conversation = [
    { speaker: 0, line: "Who ordered a single breadstick?" },
    { speaker: 1, line: "It said quantity one." },
    { speaker: 0, line: "One order. Of breadsticks." },
    { speaker: 1, line: "It came in its own bag." }
] as const

export type Badges = readonly [string, string]

export function readStory(badges: Badges, publicBadge: string = publicCard.badge) {
    const linkedLines = conversation.filter((turn) => badges[turn.speaker] === publicBadge)
    return {
        linkedLines,
        speakersDistinct: badges[0] !== badges[1]
    }
}
