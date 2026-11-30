/**
 * The opening problem: seven friends rank three places to eat. Sample data, made up
 * for the lab and labeled as such on screen. Shared by the home page and the lab so
 * both show the same ballots.
 *
 * Chosen so the obvious rules disagree: most first choices picks Pizza, which four
 * friends rank last; Thai beats each other place one-on-one; and Tacos and Thai tie
 * on first choices, so a rule that drops the fewest first choices must say what to do.
 */
import type { Election } from "./ballots"

export type Friend = { readonly name: string; readonly ranking: readonly string[] }

export const dinnerPlaces = ["Pizza", "Tacos", "Thai"] as const

export const friends: readonly Friend[] = [
    { name: "Ana", ranking: ["Pizza", "Thai", "Tacos"] },
    { name: "Ben", ranking: ["Pizza", "Thai", "Tacos"] },
    { name: "Cal", ranking: ["Pizza", "Thai", "Tacos"] },
    { name: "Dee", ranking: ["Tacos", "Thai", "Pizza"] },
    { name: "Eli", ranking: ["Tacos", "Thai", "Pizza"] },
    { name: "Fay", ranking: ["Thai", "Tacos", "Pizza"] },
    { name: "Gus", ranking: ["Thai", "Tacos", "Pizza"] }
]

export const dinnerSampleLabel = "Example votes. 1 is each friend’s favorite."

/** One ballot group per friend, so a screen can point at whose ballot did what. */
export const dinner: Election = {
    candidates: [...dinnerPlaces],
    groups: friends.map((friend) => ({ ranking: [...friend.ranking], count: 1 }))
}
