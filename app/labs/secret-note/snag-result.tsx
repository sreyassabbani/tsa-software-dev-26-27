import { arsenal } from "@/labs/secret-messages"
import type { CardProps } from "./card-content"
import { Choices, Opening } from "./parts"
import { earlierFrom, replayEnding, replayRows } from "./replay"
import { type PastTry, RetryCard } from "./retry-card"
import { attack } from "./script"
import { foldedEras, reachedEra, type SnagCard } from "./snag-progress"
import { tries } from "./trail"
import { AttackCard } from "./try-card"

const knownAt = (era: number) => arsenal.knownAt(era).map(({ id }) => id)

/** What Snag found on every try before this place on the trail, once all are judged. */
function earlier(
    { trail, results, refused }: CardProps,
    before: number
): readonly PastTry[] | undefined {
    const done = tries(trail).filter(({ at }) => at < before && !refused[at])
    const found = done.flatMap(({ at, card }) => {
        const judged = results[at]
        if (!judged) return []
        const { outcome } = judged
        const held = foldedEras(card, outcome).map(
            (era): PastTry => ({
                at,
                era,
                rule: card.rule,
                judged: {
                    ...judged,
                    outcome: {
                        kind: "survived",
                        tried: outcome.tried.filter(({ id }) => knownAt(era).includes(id)),
                        nextThreat: undefined
                    }
                }
            })
        )
        return [...held, { at, era: reachedEra(card, outcome), rule: card.rule, judged }]
    })
    return done.every(({ at }) => results[at]) ? found : undefined
}

export function SnagResult(props: CardProps & { card: SnagCard }) {
    const { at, actions, card, results, refused } = props
    if (refused[at]) {
        return (
            <>
                <Opening title={attack.refused}>{refused[at]}</Opening>
                <Choices
                    choices={actions && [{ label: attack.change, onClick: () => actions.change() }]}
                />
            </>
        )
    }
    const judged = results[at]
    const outcome = judged?.outcome
    const next = outcome?.kind === "survived" ? outcome.nextThreat?.year : undefined
    const choices = actions && [
        next !== undefined && {
            label: attack.next,
            onClick: () => actions.later(card.rule, next)
        },
        outcome?.kind === "broken" && {
            label: attack.change,
            onClick: () => actions.change()
        },
        actions.history && {
            label: attack.who,
            quiet: next !== undefined || outcome?.kind === "broken",
            onClick: actions.history
        }
    ]
    if (card.kind === "attack") {
        return (
            <AttackCard
                rule={card.rule}
                era={outcome ? reachedEra(card, outcome) : (card.from ?? card.era)}
                heldEras={outcome ? foldedEras(card, outcome) : []}
                judged={judged}
                finished={!actions}
                choices={choices}
            />
        )
    }
    const past = earlier(props, at)
    const before = past?.map(({ era, judged }) => earlierFrom(era, judged.outcome))
    return (
        <RetryCard
            rule={card.rule}
            judged={judged}
            past={past}
            knownAt={knownAt}
            rows={before && judged && replayRows(before, judged.broke ?? [], knownAt)}
            ending={before && judged && replayEnding(before, judged.outcome)}
            choices={choices}
        />
    )
}
