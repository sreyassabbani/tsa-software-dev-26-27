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
