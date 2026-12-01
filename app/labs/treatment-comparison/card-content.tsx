import { Link } from "@tanstack/react-router"
import { ArrowRight, LayoutGrid } from "lucide-react"
import { useState } from "react"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { RevealCard } from "@/components/stage/reveal-card"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { TrailHeading } from "@/components/stage/trail"
import { Button, buttonVariants } from "@/components/ui/button"
import {
    checks,
    describeTreatmentRule,
    evaluate,
    fisher,
    lind,
    mrc,
    rerun,
    runBranch,
    runCheck
} from "@/labs/treatment-comparison"
import { emptyDraft, HandEditor } from "./hand-editor"
import { controls, life, opening, reading, reveal, snag } from "./script"
import type { TreatmentCard } from "./trail"
import { TwoTrays } from "./two-trays"
import type { useTreatmentTrail } from "./use-treatment-trail"

type Actions = ReturnType<typeof useTreatmentTrail>
export function CardContent({ card, actions }: { card: TreatmentCard; actions?: Actions }) {
    const [sentence, setSentence] = useState("sentence" in card ? card.sentence : "")
    const [hand, setHand] = useState(false)
    const [draft, setDraft] = useState(emptyDraft)
    if (card.kind === "opening" || card.kind === "writing" || card.kind === "could-not-read") {
        const reasonLine =
            card.kind === "could-not-read"
                ? card.reason === "offline"
                    ? reading.offline
                    : card.reason === "no-model"
                      ? reading.noModel
                      : card.reason === "named-method"
                        ? reading.namedMethod
                        : actions?.hint || reading.hint
                : undefined
        return (
            <>
                <TrailHeading>
                    {card.kind === "opening"
                        ? opening.title
                        : card.kind === "writing"
                          ? controls.write
                          : reading.couldNotRead}
                </TrailHeading>
                {card.kind === "opening" && <TwoTrays />}
                {card.kind === "could-not-read" && (
                    <div className="flex items-center gap-2">
                        <Snag mood="thinking" size={48} />
                        <SnagBubble>{reasonLine}</SnagBubble>
                    </div>
                )}
                {actions &&
                    (hand ? (
                        <>
                            <HandEditor
                                draft={draft}
                                onEdit={setDraft}
                                onSubmit={(rule) => actions.accept(sentence, rule)}
                            />
                            <Button tone="quiet" onClick={() => setHand(false)}>
                                Write in words instead
                            </Button>
                        </>
                    ) : (
                        <>
                            <label className="grid gap-1 font-semibold">
                                {controls.write}
                                <textarea
                                    className="w-full rounded-tile border-2 border-rule p-3 font-normal"
                                    value={sentence}
                                    onChange={(e) => setSentence(e.target.value)}
                                    placeholder={controls.placeholder}
                                />
                            </label>
                            <Button
                                disabled={!sentence.trim() || actions.busy}
                                onClick={() => void actions.read(sentence)}
                            >
                                {controls.read}
                            </Button>
                            <Button tone="quiet" onClick={() => setHand(true)}>
                                {controls.hand}
                            </Button>
                        </>
                    ))}
            </>
        )
    }
    if (card.kind === "ambiguity")
        return (
            <>
                <TrailHeading>{reading.ambiguity}</TrailHeading>
                {card.rules.map((rule) => (
                    <Button
                        key={JSON.stringify(rule)}
                        disabled={!actions}
                        onClick={() => actions?.accept(card.sentence, rule)}
                    >
                        {describeTreatmentRule(rule)}
                    </Button>
                ))}
            </>
        )
    if (card.kind === "read-back")
        return (
            <>
                <TrailHeading>{reading.title}</TrailHeading>
                <div className="flex items-center gap-2">
                    <Snag mood="reading" size={48} />
                    <SnagBubble>{reading.body}</SnagBubble>
                </div>
                <p>{describeTreatmentRule(card.rule)}</p>
                {actions && (
                    <>
                        <Button onClick={() => actions.test(card.rule, 0)}>{controls.try}</Button>
                        <Button
                            tone="quiet"
                            onClick={() =>
                                actions.append({ kind: "writing", sentence: card.sentence })
                            }
                        >
                            {controls.change}
                        </Button>
                    </>
                )}
            </>
        )
    if (card.kind === "snag" || card.kind === "rerun") {
        const count =
            card.kind === "snag"
                ? card.check + 1
                : Math.max(
                      0,
                      ...(actions?.trail ?? []).flatMap((c) =>
                          c.kind === "snag" ? [c.check + 1] : []
                      )
                  )
        const results = rerun(card.rule, checks.slice(0, Math.min(count, checks.length)))
        const result =
            card.kind === "snag"
                ? runCheck(card.rule, checks[card.check % checks.length] ?? checks[0])
                : undefined
        const witness =
            result?.kind === "checked" && result.witness.kind === "assigned"
                ? result.witness
                : undefined
        const scores =
            witness && result?.kind === "checked"
                ? evaluate(witness, result.check.outcomes)
                : undefined
        const passed = result?.kind === "checked" && result.passed
        return (
            <>
                <TrailHeading>{snag.title}</TrailHeading>
                <div className="flex items-center gap-2">
                    <Snag mood={passed ? "impressed" : "found"} size={48} />
                    <SnagBubble>{passed ? snag.matched : snag.body}</SnagBubble>
                </div>
                {witness && result?.kind === "checked" && scores && (
                    <>
                        <p>{result.check.label}</p>
                        {(["usual", "treatment"] as const).map((group) => {
                            const counts = new Map<string, number>()
                            for (const id of witness[group]) {
                                const cat =
                                    result.check.people.find((p) => p.id === id)?.category ?? ""
                                counts.set(cat, (counts.get(cat) ?? 0) + 1)
                            }
                            const summary = [...counts.entries()]
                                .map(([cat, n]) => `${cat}: ${n}`)
                                .join(" · ")
                            return (
                                <p key={group}>
                                    {opening[group]}: {witness[group].join(", ")} ({summary}) ·{" "}
                                    {snag.average}:{" "}
                                    {group === "usual" ? scores.usualMean : scores.treatmentMean}
                                </p>
                            )
                        })}
                        <p>
                            {snag.difference}: {scores.estimate} · {controls.trueDifference}:{" "}
                            {scores.trueDifference}
                        </p>
                    </>
                )}
                <h3>{snag.rerun}</h3>
                <ul>
                    {results.map((r, i) => (
                        <li key={checks[i]?.label}>
                            {checks[i]?.label}:{" "}
                            {r.kind === "checked"
                                ? r.passed
                                    ? snag.matchedCheck
                                    : snag.wrongCheck
                                : controls.invalid}
                        </li>
                    ))}
                </ul>
                {actions && (
                    <>
                        {count < checks.length && (
                            <Button onClick={() => actions.test(card.rule, count)}>
                                {controls.next}
                            </Button>
                        )}
                        <Button
                            tone="quiet"
                            onClick={() => actions.append({ kind: "writing", sentence: "" })}
                        >
                            {controls.change}
                        </Button>
                        <Button tone="quiet" onClick={() => actions.reveal(card.rule)}>
                            {controls.history}
                        </Button>
                    </>
                )}
            </>
        )
    }
    if (card.kind === "reveal")
        return (
            <>
                <TrailHeading>{reveal.title}</TrailHeading>
                <p>{reveal.body}</p>
                <RevealCard
                    yours={describeTreatmentRule(card.rule)}
                    inventor={{ name: fisher.by, year: fisher.year }}
                    theirWork={reveal.fisher}
                    source={{ href: fisher.source, label: fisher.label }}
                />
                <p>
                    <a href={mrc.source}>{reveal.mrc}</a>
                </p>
                <p>
                    <a href={lind.source}>{reveal.lind}</a>
                </p>
                {actions && (
                    <Button onClick={() => actions.append({ kind: "crops", rule: card.rule })}>
                        {controls.crops}
                    </Button>
                )}
            </>
        )
    const branch = runBranch(card.rule, card.kind)
    const labels = card.kind === "crops" ? life.cropGroups : life.pageGroups
    return (
        <RealWorldCard
            title={life[card.kind]}
            source={{ href: branch.source.source, label: branch.source.label }}
        >
            <p>{card.kind === "crops" ? life.body : life.pagesBody}</p>
            {branch.assignment.kind === "assigned" ? (
                <>
                    <p>
                        {labels.usual}: {branch.assignment.usual.join(", ")}
                    </p>
                    <p>
                        {labels.treatment}: {branch.assignment.treatment.join(", ")}
                    </p>
                    <p>
                        {snag.difference}: {branch.result?.estimate}
                    </p>
                </>
            ) : (
                <p>{controls.invalid}</p>
            )}
            {actions && card.kind === "crops" && (
                <Button onClick={() => actions.finish(card.rule)}>{controls.pages}</Button>
            )}
            {actions && card.kind === "pages" && (
                <div className="flex flex-wrap gap-3">
                    <Link
                        to="/tracks/$trackId"
                        params={{ trackId: "medicine" }}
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
        </RealWorldCard>
    )
}
