import type { BallotCard } from "@/components/stage/ballot-cards"
import { type Frame, markBallot } from "./count-frames"

export type WalkthroughFrame = Frame & { countedThrough?: number }

/** Show the running totals only when individual cards represent individual votes. */
export function countWalkthrough(
    frames: readonly Frame[],
    cards: readonly BallotCard[]
): WalkthroughFrame[] {
    if (cards.length === 0 || cards.some((card) => card.voters !== undefined)) return [...frames]
    const seen = new Set<Frame["round"]>()
    return frames.flatMap((frame) => {
        const round = frame.round
        if (!round || round.measure === "wins" || seen.has(round)) return [frame]
        seen.add(round)
        const totals = new Map(round.scores.map(({ candidate }) => [candidate, 0]))
        const partial = (countedThrough: number): WalkthroughFrame => ({
            ...frame,
            countedThrough,
            round: {
                ...round,
                scores: round.scores.map(({ candidate }) => ({
                    candidate,
                    score: totals.get(candidate) ?? 0
                }))
            }
        })
        const result = [partial(-1)]
        cards.forEach((card, index) => {
            for (const choice of card.choices) {
                const mark = markBallot(frame, card, choice)
                if (mark.kind !== "counted") continue
                const amount = mark.value === "↓" ? 1 : Number(mark.value)
                totals.set(choice, (totals.get(choice) ?? 0) + amount)
            }
            result.push(partial(index))
        })
        return result
    })
}
