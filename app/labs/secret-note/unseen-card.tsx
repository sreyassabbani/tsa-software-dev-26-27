import { useState } from "react"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { Choices, Opening } from "./parts"
import { hand } from "./script"
import { message } from "./writing"

export function UnseenCard({
    rule,
    unseen,
    onUse,
    onLeave
}: {
    rule: Rule
    unseen: readonly string[]
    onUse?: (rule: Rule) => void
    onLeave?: () => void
}) {
    const [put, setPut] = useState<Readonly<Record<string, string>>>({})
    const table = rule.steps.find((step) => step.kind === "replace")
    const filled = Object.entries(put).filter(([, to]) => to.trim())
    const made =
        table?.kind === "replace" && filled.length > 0
            ? createRule(
                  {
                      steps: rule.steps.map((step) =>
                          step === table
                              ? {
                                    ...table,
                                    table: [
                                        ...table.table,
                                        ...filled.map(([from, to]) => ({
                                            from,
                                            to: to.trim().toUpperCase()
                                        }))
                                    ]
                                }
                              : step
                      )
                  },
                  { letters: message.letters.length }
              )
            : undefined
    return (
        <>
            <Opening title={hand.unseenTitle}>{hand.unseen(unseen)}</Opening>
            {onUse ? (
                <>
                    <div className="flex flex-wrap gap-3">
                        {unseen.map((letter) => (
                            <label key={letter} className="flex items-center gap-1 font-mono">
                                <span aria-hidden="true">{letter} →</span>
                                <input
                                    aria-label={hand.unseenLabel(letter)}
                                    className="field w-14 text-center font-mono uppercase"
                                    maxLength={2}
                                    value={put[letter] ?? ""}
                                    onChange={(event) =>
                                        setPut({ ...put, [letter]: event.target.value })
                                    }
                                />
                            </label>
                        ))}
                    </div>
                    {made?.kind === "invalid" ? (
                        <p className="text-fail text-sm">{made.reason}</p>
                    ) : null}
                    <Choices
                        choices={[
                            {
                                label: hand.useLetters,
                                disabled: made?.kind !== "valid",
                                onClick: () => made?.kind === "valid" && onUse(made.rule)
                            },
                            { label: hand.leaveLetters, quiet: true, onClick: () => onLeave?.() }
                        ]}
                    />
                </>
            ) : null}
        </>
    )
}
