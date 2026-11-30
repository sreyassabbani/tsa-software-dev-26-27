/**
 * Where the learner builds a ranking rule from two raw choices: what a link is worth,
 * and whether a reader can jump to any page. The sample web is ranked live as they
 * choose, and no choice names a historical method (AGENTS.md rule 10).
 */
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    createRankRule,
    describeRankRule,
    type LinkWeight,
    type RankRule,
    rankPages,
    sampleWeb
} from "@/labs/ranking-web"

const weights: readonly { id: LinkWeight; label: string }[] = [
    { id: "each-link-one", label: "Count 1 for every incoming link" },
    { id: "split-sender", label: "Each page splits its score evenly across its outgoing links" }
]

const jumpModes: readonly { value: boolean; label: string }[] = [
    { value: false, label: "Only follow links on pages" },
    { value: true, label: "Allow a small random jump (15%) to any page" }
]

export function RankingWorkbench({
    linkWeight,
    randomJump,
    era,
    onChange,
    onTest
}: {
    linkWeight: LinkWeight | ""
    randomJump: boolean | undefined
    era: string
    onChange: (next: { linkWeight: LinkWeight | ""; randomJump: boolean | undefined }) => void
    onTest: (rule: RankRule) => void
}) {
    // `undefined` means not chosen yet, because `false` (no jumping) is a real answer.
    const made =
        linkWeight && randomJump !== undefined
            ? createRankRule({ linkWeight, randomJump })
            : undefined
    const rule = made?.kind === "valid" ? made.rule : undefined
    const ranking = rule ? rankPages(sampleWeb, rule) : undefined

    return (
        <Screen
            width="wide"
            top={<LabTopBar title="Ranking the Web" detail={era} />}
            dock={
                <div className="workbench-actions">
                    <Button width="full" disabled={!rule} onClick={() => rule && onTest(rule)}>
                        Send it
                    </Button>
                </div>
            }
        >
            <h1 className="editorial-title">
                How should a search engine decide which pages matter?
            </h1>
            <p className="mt-3 max-w-prose text-(length:--text-body) text-ink-soft leading-(--leading-body)">
                Six pages link to one another. Build a rule from the choices below to score every
                page from its links.
            </p>
            <div className="workbench">
                <section className="flex flex-col gap-4" aria-label="Your ranking rule">
                    <div className="flex flex-col gap-2">
                        <p className="section-label">1. What is a link worth?</p>
                        {weights.map((item) => (
                            <Button
                                key={item.id}
                                tone={linkWeight === item.id ? "primary" : "quiet"}
                                onClick={() => onChange({ linkWeight: item.id, randomJump })}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2">
                        <p className="section-label">2. What happens when links loop?</p>
                        {jumpModes.map((item) => (
                            <Button
                                key={String(item.value)}
                                tone={randomJump === item.value ? "primary" : "quiet"}
                                onClick={() => onChange({ linkWeight, randomJump: item.value })}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </div>
                    {rule ? (
                        <div className="paper-slip">
                            <h2 className="mb-2 font-semibold">Here’s how your score works</h2>
                            <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
                                {describeRankRule(rule).map((line) => (
                                    <li key={line}>{line}</li>
                                ))}
                            </ol>
                        </div>
                    ) : null}
                </section>

                <div className="workbench-evidence flex flex-col gap-5">
                    <section aria-labelledby="sample-web">
                        <Kicker id="sample-web">Sample pages & outgoing links</Kicker>
                        <ul className="mt-3 grid gap-2 font-mono text-xs sm:grid-cols-2">
                            {sampleWeb.pages.map((page) => (
                                <li key={page} className="paper-slip">
                                    {page} → {(sampleWeb.links[page] ?? []).join(", ")}
                                </li>
                            ))}
                        </ul>
                    </section>
                    {ranking ? (
                        <section className="paper-slip" aria-label="Sample page scores">
                            <h3 className="mb-2 font-semibold">Your top pages</h3>
                            <ol className="space-y-1 font-mono text-sm">
                                {ranking.map((row) => (
                                    <li key={row.page}>
                                        {row.page}: {row.score}
                                    </li>
                                ))}
                            </ol>
                        </section>
                    ) : null}
                    <AdversaryLine
                        era={era}
                        line="I’ll build a ring of fake pages and try to outrank Library."
                    />
                </div>
            </div>
        </Screen>
    )
}
