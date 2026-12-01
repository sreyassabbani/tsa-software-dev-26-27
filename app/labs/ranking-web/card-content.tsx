import { Link } from "@tanstack/react-router"
import { CircleCheck, CircleX, ExternalLink } from "lucide-react"
import { useState } from "react"
import { HintSentence } from "@/app/labs/fair-elections/hint-sentence"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { RevealCard } from "@/components/stage/reveal-card"
import { Button, buttonVariants } from "@/components/ui/button"
import {
    brinPage,
    describeRankRule,
    evaluateCase,
    ncaa2024Games,
    ncaa2024Positions,
    ncaa2024Source,
    ncaa2024Web,
    rankFrames,
    rerunCases,
    webCaseFor
} from "@/labs/ranking-web"
import { CardHeading, ComposeMethod, ReadBackView, SentenceForm } from "./compose-method"
import { attack, problem, reading, realWorld, reveal } from "./script"
import type { SearchCard } from "./trail"
import type { useSearchTrail } from "./use-search-trail"
import { formatScore, WebDiagram } from "./web-diagram"

type Actions = ReturnType<typeof useSearchTrail>

function failedTitle(reason: Extract<SearchCard, { kind: "could-not-read" }>["reason"]) {
    switch (reason) {
        case "stuck":
            return reading.stuck
        case "offline":
            return reading.offlineTitle
        case "no-model":
            return reading.noModelTitle
        default:
            return reading.unreadable
    }
}

function failedMessage(card: Extract<SearchCard, { kind: "could-not-read" }>) {
    switch (card.reason) {
        case "stuck":
            return reading.stuckFallback
        case "offline":
            return reading.offline
        case "no-model":
            return reading.noModel
        case "named-method":
            return reading.namedMethod
        case "unsupported":
            return reading.unsupported
        default:
            return reading.failed
    }
}

export function CardContent({
    card,
    after,
    actions
}: {
    card: SearchCard
    after?: SearchCard
    actions?: Actions
}) {
    const editWords = (writing: SearchCard & { writing?: unknown }) =>
        "writing" in writing
            ? (writing.writing as Extract<SearchCard, { kind: "problem" }>["writing"])
            : { way: "words" as const, text: "" }

    switch (card.kind) {
        case "problem":
        case "editor":
        case "change":
            return (
                <ComposeMethod
                    kind={card.kind}
                    writing={card.writing}
                    onUpdate={actions && ((writing) => actions.revise({ ...card, writing }))}
                    onRead={
                        actions &&
                        ((text) =>
                            actions.append({
                                kind: "reading",
                                writing: { ...card.writing, way: "words", text }
                            }))
                    }
                    onHand={
                        actions &&
                        (() =>
                            actions.append({
                                kind: "editor",
                                writing: { ...card.writing, way: "steps" }
                            }))
                    }
                    onWords={
                        actions &&
                        (() =>
                            actions.append({
                                kind: "change",
                                writing: { ...card.writing, way: "words" }
                            }))
                    }
                    onHint={
                        actions &&
                        (() =>
                            actions.append({
                                kind: "could-not-read",
                                reason: "stuck",
                                writing: card.writing,
                                sentence: card.writing.text.trim(),
                                help: { kind: "pending" }
                            }))
                    }
                    onRun={
                        actions &&
                        ((rule) =>
                            actions.append({
                                kind: "read-back",
                                writing: card.writing,
                                rule
                            }))
                    }
                />
            )

        case "reading":
            return (
                <div aria-live="polite">
                    <CardHeading mood="thinking">{reading.working}</CardHeading>
                </div>
            )

        case "detail":
            return (
                <>
                    <CardHeading>{reading.missing}</CardHeading>
                    <p className="font-medium">{reading.questions[card.detail]}</p>
                    <SentenceForm
                        text={card.answer ?? ""}
                        onText={actions && ((answer) => actions.revise({ ...card, answer }))}
                        onRead={
                            actions &&
                            ((value) =>
                                actions.append({
                                    kind: "reading",
                                    detail: card.detail,
                                    writing: {
                                        ...card.writing,
                                        way: "words",
                                        text: `${card.writing.text}\n${value}`
                                    }
                                }))
                        }
                        onHand={
                            actions &&
                            (() =>
                                actions.append({
                                    kind: "editor",
                                    writing: { ...card.writing, way: "steps" }
                                }))
                        }
                        label={reading.ownWords}
                        submit={reading.add}
                        handLabel={problem.byHand}
                    />
                </>
            )

        case "compare":
            return (
                <>
                    <CardHeading mood="reading" speaks>
                        {reading.compareTitle}
                    </CardHeading>
                    <p className="font-semibold">{reading.pickOne}</p>
                    <div className="grid max-w-xl gap-2">
                        {card.rules.map((rule) => (
                            <Button
                                key={`${rule.linkWeight}-${String(rule.randomJump)}`}
                                tone="quiet"
                                width="full"
                                className="justify-start text-left"
                                disabled={!actions}
                                onClick={() =>
                                    actions?.append({
                                        kind: "read-back",
                                        writing: card.writing,
                                        rule
                                    })
                                }
                            >
                                {describeRankRule(rule).join(" ")}
                            </Button>
                        ))}
                    </div>
                </>
            )

        case "could-not-read": {
            const sample = webCaseFor("sample")
            return (
                <>
                    <CardHeading>{failedTitle(card.reason)}</CardHeading>
                    <div aria-live="polite" className="grid gap-3">
                        <HintSentence sentence={card.sentence} help={card.help} />
                        {card.help?.kind !== "pending" ? (
                            <p>
                                {card.help?.kind === "hint" ? card.help.hint : failedMessage(card)}
                            </p>
                        ) : null}
                    </div>
                    {actions ? (
                        <SentenceForm
                            text={card.writing.text}
                            onText={(text) =>
                                actions.revise({
                                    ...card,
                                    writing: { ...card.writing, text }
                                })
                            }
                            onRead={(text) =>
                                actions.append({
                                    kind: "reading",
                                    writing: { ...card.writing, way: "words", text }
                                })
                            }
                            onHand={() =>
                                actions.append({
                                    kind: "editor",
                                    writing: { ...editWords(card), way: "steps" }
                                })
                            }
                            label={reading.edit}
                            submit={reading.retry}
                            handLabel={reading.fallback}
                        />
                    ) : null}
                    <details className="rounded-tile border border-rule bg-paper px-3 py-2">
                        <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">
                            {reading.backToWeb}
                        </summary>
                        <div className="pb-2">
                            <WebDiagram
                                graph={sample.graph}
                                positions={sample.positions}
                                showChips={false}
                            />
                        </div>
                    </details>
                </>
            )
        }

        case "read-back":
            return (
                <ReadBackView
                    writing={card.writing}
                    rule={card.rule}
                    onConfirm={actions && (() => actions.testRule(card.rule))}
                    onChange={actions?.change}
                />
            )

        case "attack":
            return <AttackCardBody card={card} after={after} actions={actions} />

        case "held": {
            const reruns = rerunCases(card.rule, ["sample", "spam-ring", "closed-loop"])
            return (
                <>
                    <CardHeading mood="impressed" speaks>
                        {attack.heldLine}
                    </CardHeading>
                    <p>{attack.heldNote}</p>
                    <ul className="flex flex-wrap gap-2">
                        {reruns.map(({ webCase: item, winner }) => (
                            <li
                                key={item.id}
                                className="inline-flex items-center gap-1.5 rounded-tile border border-pass bg-surface px-3 py-1.5 text-sm font-medium"
                            >
                                <CircleCheck size={16} className="text-pass" aria-hidden="true" />
                                <span>
                                    {item.title}: <strong>{winner}</strong> #1
                                </span>
                            </li>
                        ))}
                    </ul>
                    {actions ? (
                        <div>
                            <Button onClick={actions.reveal}>{attack.revealButton}</Button>
                        </div>
                    ) : null}
                </>
            )
        }

        case "reveal":
            return (
                <>
                    <CardHeading>{reveal.matched}</CardHeading>
                    <RevealCard
                        yours={
                            card.writing.way === "words" && card.writing.text ? (
                                card.writing.text
                            ) : (
                                <ol className="grid gap-1 text-sm">
                                    {describeRankRule(card.rule).map((step) => (
                                        <li key={step}>{step}</li>
                                    ))}
                                </ol>
                            )
                        }
                        yoursLabel={card.writing.way === "words" ? undefined : reveal.stepsLabel}
                        inventor={{ name: brinPage.by, year: brinPage.year, words: brinPage.quote }}
                        source={{ href: brinPage.source, label: reveal.source }}
                    />
                    <p className="max-w-prose">{reveal.ruleNote(card.rule)}</p>
                    {actions ? (
                        <div>
                            <Button onClick={actions.realWorld}>{reveal.next}</Button>
                        </div>
                    ) : null}
                </>
            )

        case "real-world":
            return <RealWorldBody card={card} after={after} actions={actions} />
    }
}

function AttackCardBody({
    card,
    after,
    actions
}: {
    card: Extract<SearchCard, { kind: "attack" }>
    after?: SearchCard
    actions?: Actions
}) {
    const animate = Boolean(actions && !after)
    const [settled, setSettled] = useState(!animate)
    const webCase = webCaseFor(card.caseId)
    const outcome = evaluateCase(webCase, card.rule)
    const reruns = card.priorCases.length > 1 ? rerunCases(card.rule, card.priorCases) : []
    const line =
        card.caseId === "spam-ring"
            ? attack.spamRing
            : card.fixedEarlier
              ? attack.fixedSpam
              : attack.closedLoop
    const detail = card.caseId === "spam-ring" ? attack.spamEvidence : attack.loopEvidence

    return (
        <>
            <CardHeading mood="found" speaks>
                {line}
            </CardHeading>
            {reruns.length > 0 ? (
                <section className="grid gap-1.5" aria-label={attack.rerunsLabel}>
                    <p className="text-ink-soft text-xs font-semibold uppercase tracking-wide">
                        {attack.rerunsLabel}
                    </p>
                    <ul className="flex flex-wrap gap-2">
                        {reruns.map(({ webCase: item, passed }) => (
                            <li
                                key={item.id}
                                className="inline-flex items-center gap-1.5 rounded-tile border border-rule bg-surface px-2.5 py-1 text-xs font-medium"
                            >
                                {passed ? (
                                    <CircleCheck
                                        size={14}
                                        className="text-pass"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <CircleX size={14} className="text-fail" aria-hidden="true" />
                                )}
                                <span>{item.title}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
            <WebDiagram
                graph={webCase.graph}
                positions={webCase.positions}
                frames={outcome.frames}
                linkWeight={card.rule.linkWeight}
                animate={animate}
                onSettledChange={setSettled}
            />
            <p className="text-lg font-semibold" aria-live="polite">
                {settled ? (
                    <>
                        {attack.winnerLine(outcome.winner)}{" "}
                        <span className="font-normal text-base text-ink-soft">{detail}</span>
                    </>
                ) : (
                    <span className="font-normal text-base text-ink-soft">
                        {attack.runningLine}
                    </span>
                )}
            </p>
            {actions ? (
                <div>
                    <Button onClick={actions.change}>{attack.fixButton}</Button>
                </div>
            ) : null}
        </>
    )
}

function RealWorldBody({
    card,
    after,
    actions
}: {
    card: Extract<SearchCard, { kind: "real-world" }>
    after?: SearchCard
    actions?: Actions
}) {
    const animate = Boolean(actions && !after)
    const [settled, setSettled] = useState(!animate)
    const frames = rankFrames(ncaa2024Web, card.rule)
    const top = frames.at(-1)?.scores[0]

    return (
        <>
            <RealWorldCard
                title={realWorld.title}
                source={{ href: ncaa2024Source.url, label: ncaa2024Source.label }}
            >
                <p className="max-w-prose">{realWorld.intro}</p>
                {top ? (
                    <p className="font-semibold" aria-live="polite">
                        {settled
                            ? `#1: ${top.page} (${formatScore(top.score, card.rule.linkWeight)})`
                            : attack.runningLine}
                    </p>
                ) : null}
                <WebDiagram
                    graph={ncaa2024Web}
                    positions={ncaa2024Positions}
                    frames={frames}
                    linkWeight={card.rule.linkWeight}
                    animate={animate}
                    tapHint={realWorld.tapHint}
                    onSettledChange={setSettled}
                />
                <details className="rounded-tile border border-rule bg-paper px-3 py-2">
                    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">
                        {realWorld.gamesLabel}
                    </summary>
                    <ul className="grid gap-1 pb-2 text-sm text-ink-soft">
                        {ncaa2024Games.map((game) => (
                            <li key={`${game.winner}-${game.loser}`}>
                                <strong className="text-ink">{game.winner}</strong>{" "}
                                {game.winnerScore}–{game.loserScore} {game.loser} ({game.round})
                            </li>
                        ))}
                    </ul>
                </details>
                <p className="text-sm text-ink-soft">
                    {realWorld.papersNote}{" "}
                    <a
                        href={realWorld.papersSourceUrl}
                        className="inline-flex min-h-11 items-center gap-1 text-accent underline underline-offset-4"
                    >
                        <ExternalLink size={14} aria-hidden="true" />
                        {realWorld.papersSourceLabel}
                    </a>
                </p>
            </RealWorldCard>
            {actions ? (
                <div className="flex flex-wrap gap-2">
                    <Link
                        to="/tracks/$trackId"
                        params={{ trackId: "search" }}
                        className={buttonVariants()}
                    >
                        {realWorld.done}
                    </Link>
                    <Button tone="bare" onClick={actions.restart}>
                        {realWorld.retry}
                    </Button>
                </div>
            ) : null}
        </>
    )
}
