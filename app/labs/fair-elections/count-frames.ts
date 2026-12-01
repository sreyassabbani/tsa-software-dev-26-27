import type { BallotCard, BallotMark } from "@/components/stage/ballot-cards"
import {
    type Election,
    evaluateRule,
    pairwiseMatrix,
    type Round,
    type VotingRule,
    withoutCandidate
} from "@/labs/fair-elections"
import { firstChoices } from "@/labs/fair-elections/ballots"
import { hasPartialBallots } from "@/labs/fair-elections/describe"
import { dinner, friends } from "@/labs/fair-elections/dinner"
import { nextChoiceCounts } from "@/labs/fair-elections/tie-break"
import { playback, readBack } from "./script"

export const dinnerCards: readonly BallotCard[] = friends.map(({ name, ranking }) => ({
    label: name,
    choices: ranking
}))

export function electionCards(election: Election): readonly BallotCard[] {
    if (election === dinner) return dinnerCards
    const total = election.groups.reduce((sum, group) => sum + group.count, 0)
    if (total <= 30) {
        const dinnerPlaces = election.candidates.every((candidate) =>
            dinner.candidates.includes(candidate)
        )
        return election.groups
            .flatMap(({ ranking, count }) => Array.from({ length: count }, () => ranking))
            .map((choices, index) => ({
                label: (dinnerPlaces && friends[index]?.name) || `Friend ${index + 1}`,
                choices
            }))
    }
    return election.groups.map(({ ranking, count }, index) => ({
        id: String(index),
        label: playback.friendOrder(count),
        voters: count,
        choices: ranking
    }))
}

type Match = { a: string; b: string; aheadA: number; aheadB: number }

type ChoiceTally = {
    measure: "second-choices" | "third-choices"
    place: number
    scores: Round["scores"]
}

export type Frame = {
    step: number
    dropped: readonly string[]
    round?: Round | ChoiceTally
    points?: readonly number[]
    removed?: string
    matches?: readonly Match[]
}

function choiceTallies(
    election: Election,
    scores: Round["scores"],
    candidate: string
): ChoiceTally[] {
    const total = scores.find((score) => score.candidate === candidate)?.score
    let tied = scores.filter(({ score }) => score === total).map(({ candidate }) => candidate)
    if (tied.length < 2) return []

    const tallies: ChoiceTally[] = []
    for (const [index, counts] of nextChoiceCounts(election).entries()) {
        const place = index + 1
        const measure = place === 1 ? "second-choices" : "third-choices"
        const scores = tied
            .map((candidate) => ({ candidate, score: counts.get(candidate) ?? 0 }))
            .sort((a, b) => b.score - a.score)
        tallies.push({ measure, place, scores })
        const next = counts.get(candidate) ?? 0
        tied = scores.filter(({ score }) => score === next).map(({ candidate }) => candidate)
        if (tied.length < 2) break
    }
    return tallies
}

function comparisons(election: Election, pairs: readonly [string, string][]): Match[] {
    const matrix = pairwiseMatrix(election)
    return pairs.map(([a, b]) => ({
        a,
        b,
        aheadA: matrix.get(a)?.get(b) ?? 0,
        aheadB: matrix.get(b)?.get(a) ?? 0
    }))
}

export function countPlayback(election: Election, rule: VotingRule) {
    const steps = playback.steps(rule, election).map(({ text }) => text)
    const { rounds, winner } = evaluateRule(election, rule)
    const { count } = rule
    const direct = count.kind === "beats-everyone" ? count.otherwise : count
    const prefix = count.kind === "beats-everyone" ? 3 : 0
    const frames: Frame[] = []
    let dropped: string[] = []
    let current = election

    const push = (step: number, frame?: Omit<Frame, "step" | "dropped">) =>
        frames.push({ step, dropped, ...frame })
    const tieStep = steps.length - 1
    const showTie = (scores: Round["scores"], candidate: string) => {
        if (rule.tieBreak !== "next-choices") return
        for (const round of choiceTallies(current, scores, candidate)) {
            push(tieStep, { round })
        }
    }

    if (prefix > 0) {
        const pairs = election.candidates.flatMap((a, i) =>
            election.candidates.slice(i + 1).map((b): [string, string] => [a, b])
        )
        const matches = comparisons(election, pairs)
        push(0, { matches })
        push(1, { round: rounds[0], matches })
        if (rounds.length > 1) push(2, { round: rounds[0] })
    }

    const scoring =
        direct.kind === "points"
            ? direct.points
            : direct.kind === "rounds" && direct.remove.kind === "fewest-points"
              ? direct.remove.points
              : undefined
    for (const round of rounds.slice(prefix > 0 ? 1 : 0)) {
        const points = round.measure === "points" ? scoring : undefined
        const data = { round, points }
        if (direct.kind === "rounds") {
            if (round.removed === undefined) {
                push(steps.length - 2, data)
                continue
            }
            if (points) {
                push(prefix, data)
                push(prefix + 1, data)
            }
            if (direct.remove.kind === "loses-one-on-one") {
                push(prefix, data)
                const [a, b] = round.scores.slice(-2)
                const before = round.scores.at(-3)
                if (a && before?.score === a.score) showTie(round.scores, a.candidate)
                const matches = a && b ? comparisons(current, [[a.candidate, b.candidate]]) : []
                push(prefix + 1, { ...data, matches })
                const match = matches[0]
                if (match) {
                    showTie(
                        [
                            { candidate: match.a, score: match.aheadA },
                            { candidate: match.b, score: match.aheadB }
                        ],
                        round.removed
                    )
                }
            } else {
                push(prefix + (points ? 2 : 0), data)
                if (direct.remove.kind === "most-last" && hasPartialBallots(election)) {
                    push(prefix + 1, data)
                }
                showTie(round.scores, round.removed)
            }
            dropped = [...dropped, round.removed]
            current = withoutCandidate(current, round.removed)
            push(steps.length - 3, { removed: round.removed })
            if (current.candidates.length === 1) push(steps.length - 2)
            continue
        }
        const firstFrame =
            round.measure === "wins"
                ? {
                      ...data,
                      matches: comparisons(
                          current,
                          current.candidates.flatMap((a, i) =>
                              current.candidates.slice(i + 1).map((b): [string, string] => [a, b])
                          )
                      )
                  }
                : data
        for (let step = prefix; step < steps.length - 1; step++) {
            push(step, step === prefix ? firstFrame : data)
        }
    }

    const last = frames.at(-1)
    if (last?.round && !("place" in last.round)) showTie(last.round.scores, winner)
    if (frames.at(-1) === last) push(tieStep, { round: last?.round, points: last?.points })
    return { frames, steps, winner }
}

export function markBallot(frame: Frame, ballot: BallotCard, choice: string): BallotMark {
    if (frame.dropped.includes(choice)) return { kind: "dropped" }
    const ranking = ballot.choices.filter((candidate) => !frame.dropped.includes(candidate))
    const place = ranking.indexOf(choice)
    const rank = frame.dropped.length ? place + 1 : undefined
    if (
        frame.round &&
        "place" in frame.round &&
        frame.round.place === place &&
        frame.round.scores.some(({ candidate }) => candidate === choice)
    ) {
        return { kind: "counted", value: "+1", rank }
    }
    if (frame.points?.[place]) return { kind: "counted", value: `+${frame.points[place]}`, rank }
    if (frame.round?.measure === "first-choices" && place === 0)
        return { kind: "counted", value: "+1", rank }
    if (
        frame.round?.measure === "last-places" &&
        ranking.length === frame.round.scores.length &&
        place === ranking.length - 1
    ) {
        return { kind: "counted", value: "↓", label: playback.lastChoice, rank }
    }
    return { kind: "plain", rank }
}

export function playbackReason(
    election: Election,
    run: ReturnType<typeof countPlayback>,
    rule: VotingRule
) {
    const { winner, frames } = run
    const frame = frames.at(-1)
    if (!frame) return
    const { round, dropped } = frame
    const firsts = firstChoices(election)
    const favorites = firsts.get(winner) ?? 0
    const count = rule.count
    if (
        count.kind === "points" &&
        (count.points[0] ?? 0) > 0 &&
        count.points.slice(1).every((points) => points === 0) &&
        [...firsts].every(([other, score]) => other === winner || score < favorites)
    ) {
        return readBack.favorite(winner, favorites)
    }
    if (dropped.length) return readBack.removed(dropped, winner)
    const score = round?.scores.find((entry) => entry.candidate === winner)?.score
    if (score === undefined) return
    const tied = round?.scores.find((entry) => entry.candidate !== winner && entry.score === score)
    if (round && "place" in round) {
        return tied ? readBack.stillTied(winner) : readBack.nextChoice(winner, round.place, score)
    }
    if (tied) return readBack.tie(winner, winner, tied.candidate)
    if (round?.measure === "points") return readBack.points(winner, score)
    if (round?.measure === "last-places") return readBack.leastLast(winner, score)
    if (round?.measure === "wins") return readBack.wins(winner, score)
    return readBack.favorite(winner, favorites)
}
