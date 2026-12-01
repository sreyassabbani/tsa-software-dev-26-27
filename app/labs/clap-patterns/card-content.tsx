import { Link } from "@tanstack/react-router"
import { ArrowRight, LayoutGrid } from "lucide-react"
import { useState } from "react"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { RevealCard } from "@/components/stage/reveal-card"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { TrailHeading } from "@/components/stage/trail"
import { Button, buttonVariants } from "@/components/ui/button"
import {
    bjorklund,
    branches,
    bresenham,
    describeClapRule,
    evaluateClaps,
    recognizeClaps,
    runBranch,
    toussaint
} from "@/labs/clap-patterns"
import { BeatCircle, WindowStrip } from "./beat-circle"
import { HandEditor } from "./hand-editor"
import { life, opening, reveal, snag, writing } from "./script"
import { type ClapCard, snagChecks } from "./trail"
import type { useClapTrail } from "./use-clap-trail"

export function CardContent({
    card,
    actions
}: {
    card: ClapCard
    actions?: ReturnType<typeof useClapTrail>
}) {
    const [text, setText] = useState("sentence" in card ? card.sentence : "")
    const [hand, setHand] = useState(false)
    if (card.kind === "opening") {
        const placed = card.pattern.filter(Boolean).length
        return (
            <>
                <TrailHeading>{opening.title}</TrailHeading>
                <p>{opening.body}</p>
                <BeatCircle
                    pattern={card.pattern}
                    caption={opening.count(placed)}
                    onToggle={
                        actions &&
                        ((i) =>
                            actions.revise({
                                ...card,
                                pattern: card.pattern.map((v, n) => (n === i ? !v : v))
                            }))
                    }
                />
                {actions && (
                    <Button
                        disabled={placed !== 3}
                        onClick={() => actions.append({ kind: "writing", sentence: "" })}
                    >
                        {opening.next}
                    </Button>
                )}
            </>
        )
    }
    if (card.kind === "writing" || card.kind === "could-not-read") {
        const reasonLine =
            card.kind === "could-not-read"
                ? card.reason === "offline"
                    ? writing.offline
                    : card.reason === "no-model"
                      ? writing.noModel
                      : card.reason === "named-method"
                        ? writing.namedMethod
                        : actions?.hint || writing.hint
                : writing.body
        return (
            <>
                <TrailHeading>
                    {card.kind === "writing" ? writing.title : writing.couldNotRead}
                </TrailHeading>
                {card.kind === "could-not-read" ? (
                    <div className="flex items-center gap-2">
                        <Snag mood="thinking" size={48} />
                        <SnagBubble>{reasonLine}</SnagBubble>
                    </div>
                ) : (
                    <p>{reasonLine}</p>
                )}
                {actions &&
                    (hand ? (
                        <>
                            <HandEditor onSubmit={(rule) => actions.accept(text, rule)} />
                            <Button tone="quiet" onClick={() => setHand(false)}>
                                {writing.wordsInstead}
                            </Button>
                        </>
                    ) : (
                        <>
                            <textarea
                                aria-label={writing.title}
                                placeholder={writing.placeholder}
                                className="min-h-24 w-full rounded-tile border-2 border-rule p-3"
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            />
                            <Button
                                disabled={!text.trim() || actions.busy}
                                onClick={() => void actions.read(text)}
                            >
                                {writing.readBack}
                            </Button>
                            <Button tone="quiet" onClick={() => setHand(true)}>
                                {writing.byHand}
                            </Button>
                        </>
                    ))}
            </>
        )
    }
    if (card.kind === "ambiguity")
        return (
            <>
                <TrailHeading>{writing.ambiguity}</TrailHeading>
                {card.readings.map((rule) => (
                    <Button
                        key={JSON.stringify(rule)}
                        disabled={!actions}
                        onClick={() => actions?.accept(card.sentence, rule)}
                    >
                        {describeClapRule(rule)}
                    </Button>
                ))}
            </>
        )
    if (card.kind === "reading") {
        const preview = evaluateClaps(card.rule, 8, 3)
        return (
            <>
                <TrailHeading>{writing.readBackTitle}</TrailHeading>
                <div className="flex items-center gap-2">
                    <Snag mood="reading" size={48} />
                    <SnagBubble>{writing.readBackSnag}</SnagBubble>
                </div>
                <p>{describeClapRule(card.rule)}</p>
                {preview.kind === "played" && (
                    <div className="grid gap-1">
                        <p className="text-sm font-semibold">{writing.preview}</p>
                        <BeatCircle pattern={preview.pattern} />
                    </div>
                )}
                {actions && (
                    <>
                        <Button
                            onClick={() =>
                                actions.append({ kind: "snag", rule: card.rule, year: 1965 })
                            }
                        >
                            {writing.tryLoops}
                        </Button>
                        <Button
                            tone="quiet"
                            onClick={() =>
                                actions.append({ kind: "writing", sentence: card.sentence })
                            }
                        >
                            {writing.change}
                        </Button>
                    </>
                )}
            </>
        )
    }
    if (card.kind === "snag") {
        const results = snagChecks(card)
        const failure = results.find((result) => !result.passed)
        return (
            <>
                <TrailHeading>{snag.title}</TrailHeading>
                <div className="flex items-center gap-2">
                    <Snag mood={failure ? "found" : "impressed"} size={48} />
                    <SnagBubble>
                        {failure ? snag.broke(failure.check.beats, failure.check.claps) : snag.held}
                    </SnagBubble>
                </div>
                {results.map((result) => (
                    <div key={`${result.check.kind}-${result.check.beats}`} className="grid gap-2">
                        <p className="font-semibold">
                            {result.check.beats} beats, {result.check.claps} claps:{" "}
                            {result.passed ? "Evenly spaced." : "Uneven."}
                        </p>
                        {result.evidence?.kind === "invalid" && <p>{result.evidence.reason}</p>}
                        {result.evidence?.kind === "prefix" && (
                            <p>
                                First {result.evidence.length} beats had {result.evidence.actual}{" "}
                                claps instead of about {result.evidence.ideal.toFixed(1)}.
                            </p>
                        )}
                        {result.evidence?.kind === "windows" && result.trace.kind === "played" && (
                            <WindowStrip
                                pattern={result.trace.pattern}
                                windows={result.evidence.windows}
                            />
                        )}
                    </div>
                ))}
                {actions && (
                    <>
                        <Button
                            onClick={() =>
                                card.year === 1965
                                    ? actions.append({ kind: "snag", rule: card.rule, year: 2003 })
                                    : actions.reveal(card.rule)
                            }
                        >
                            {card.year === 1965 ? snag.more : snag.reveal}
                        </Button>
                        <Button
                            tone="quiet"
                            onClick={() => actions.append({ kind: "writing", sentence: "" })}
                        >
                            {writing.change}
                        </Button>
                    </>
                )}
            </>
        )
    }
    if (card.kind === "reveal") {
        const families = recognizeClaps(card.rule)
        const matched = families.includes("balanced") || families.includes("fixed-origin")
        return (
            <>
                <TrailHeading>{matched ? reveal.title : reveal.relatedTitle}</TrailHeading>
                <p>{matched ? reveal.body : reveal.relatedBody}</p>
                {[bjorklund, toussaint, bresenham].map((source) => (
                    <RevealCard
                        key={source.year}
                        yours={describeClapRule(card.rule)}
                        inventor={{ name: source.by, year: source.year }}
                        source={{ href: source.source, label: source.label }}
                        theirWork={source === toussaint ? <p>Cuban tresillo</p> : undefined}
                    />
                ))}
                {actions && (
                    <Button onClick={() => actions.finish(card.rule)}>
                        Show me where this shows up in real life
                    </Button>
                )}
            </>
        )
    }
    return (
        <>
            <TrailHeading>{life.title}</TrailHeading>
            <p>{life.body}</p>
            {branches.map((branch) => {
                const result = runBranch(card.rule, branch)
                return (
                    <RealWorldCard
                        key={branch.id}
                        title={life.branches[branch.id]}
                        source={{ href: branch.source.source, label: branch.source.label }}
                    >
                        {result.trace.kind === "played" ? (
                            <div className="grid gap-3">
                                <div className="grid gap-1">
                                    <p className="text-sm font-semibold">{life.yours}</p>
                                    <BeatCircle pattern={result.trace.pattern} />
                                </div>
                                {"rhythm" in branch && (
                                    <div className="grid gap-1">
                                        <p className="text-sm font-semibold">{life.cited}</p>
                                        <BeatCircle pattern={branch.rhythm.map(Boolean)} />
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p>{result.trace.reason}</p>
                        )}
                    </RealWorldCard>
                )
            })}
            {actions && (
                <div className="flex flex-wrap gap-3">
                    <Link
                        to="/tracks/$trackId"
                        params={{ trackId: "rhythm" }}
                        className={buttonVariants()}
                    >
                        What comes after this?
                        <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link to="/" className={buttonVariants({ tone: "quiet" })}>
                        <LayoutGrid size={18} aria-hidden="true" />
                        New question
                    </Link>
                </div>
            )}
        </>
    )
}
