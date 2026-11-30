import { Coins, ListOrdered, Scale } from "lucide-react"
import { CrossedOutPlace, TwoPlaces } from "@/components/icons/voting"
import { RuleSteps } from "@/components/stage/rule-playback"
import type { Election, VotingRule } from "@/labs/fair-elections"
import { playback } from "./script"

const icons = {
    points: Coins,
    "cross-out": CrossedOutPlace,
    compare: TwoPlaces,
    tie: Scale,
    count: ListOrdered
}

/**
 * Only the step being played, pinned above the cards it changes. A whole list beside
 * moving cards split a phone reader's attention; the list waits until the end.
 */
export function CurrentStep({
    rule,
    election,
    active
}: {
    rule: VotingRule
    election: Election
    active: number
}) {
    const steps = playback.steps(rule, election)
    const step = steps[active]
    if (!step) return null
    const Icon = icons[step.action]
    return (
        <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 rounded-tile bg-[color:var(--owner-color,var(--color-you))] p-3 font-semibold leading-snug text-white">
            <Icon size={18} aria-hidden="true" className="mt-0.5" />
            <span>
                <span className="block text-xs font-medium opacity-85">
                    {playback.stepOf(active + 1, steps.length)}
                </span>
                {step.text}
            </span>
        </p>
    )
}

export function VotingSteps({
    rule,
    election,
    active
}: {
    rule: VotingRule
    election: Election
    active?: number
}) {
    const steps = playback.steps(rule, election)
    return (
        <RuleSteps
            steps={steps.map(({ text }) => text)}
            icons={steps.map(({ action }) => icons[action])}
            active={active}
        />
    )
}
