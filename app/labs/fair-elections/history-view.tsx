import { RevealCard } from "@/components/stage/reveal-card"
import { Button } from "@/components/ui/button"
import { createInvention, families } from "@/labs/fair-elections"
import { dinner } from "@/labs/fair-elections/dinner"
import {
    approvalExcerpt,
    bordaExcerpt,
    condorcetExcerpt,
    coombs,
    wareExcerpt
} from "@/labs/fair-elections/history"
import { CardHeading } from "./compose-rule"
import { history } from "./script"
import type { Authored } from "./trail"
import { VotingSteps } from "./voting-steps"

const sources = {
    borda: bordaExcerpt,
    plurality: bordaExcerpt,
    irv: wareExcerpt,
    condorcet: condorcetExcerpt,
    approval: approvalExcerpt,
    coombs,
    custom: bordaExcerpt
}

export function HistoryReveal({
    rule,
    writing,
    onContinue
}: Authored & { onContinue?: () => void }) {
    const invention = createInvention(rule)
    const family = families.find((candidate) => candidate.matches(invention))?.id ?? "custom"
    const source = sources[family]
    const quote = "quote" in source ? source.quote : undefined
    return (
        <>
            <CardHeading>
                {family === "custom" || family === "plurality" || family === "approval"
                    ? history.related
                    : history.opening}
            </CardHeading>
            <RevealCard
                yours={
                    writing.way === "words" && writing.text ? (
                        writing.text
                    ) : (
                        <VotingSteps rule={rule} election={dinner} />
                    )
                }
                inventor={{ name: source.by, year: source.year, words: quote }}
                source={{
                    href: source.source,
                    label: "translationCredit" in source ? history.translation : history.source,
                    translationCredit:
                        "translationCredit" in source ? source.translationCredit : undefined
                }}
            />
            <p className="max-w-prose">{history.connections[family]}</p>
            {onContinue ? (
                <Button className="justify-self-start" onClick={onContinue}>
                    {history.realLife}
                </Button>
            ) : null}
        </>
    )
}
