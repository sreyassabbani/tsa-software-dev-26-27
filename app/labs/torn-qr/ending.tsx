import { Link } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { RevealCard } from "@/components/stage/reveal-card"
import { TrailHeading } from "@/components/stage/trail"
import { Button, buttonVariants } from "@/components/ui/button"
import { recognize } from "@/engine/recognition"
import { branches } from "@/labs/pathways/branches"
import { cardTrick, families, hamming, qrCode, reedSolomon } from "@/labs/torn-qr"
import { hammingPaperGroups } from "@/labs/torn-qr/history"
import { runSmudge } from "@/labs/torn-qr/smudge"
import { history, life } from "./script"
import { Strip } from "./strip"
import { type Authored, makeInvention } from "./trail"
import { YourSteps } from "./trial"

export const inventor = { name: hamming.by, year: hamming.year }

export function QrReveal({ author, onNext }: { author: Authored; onNext?: () => void }) {
    const found = recognize(makeInvention(author), families)
    const family = found.kind === "recognized" ? found.family : undefined
    const match = family?.id === "hamming-7-4"
    const connection = match
        ? history.exact
        : family?.id === "grid-parity"
          ? history.grid
          : family?.id.startsWith("repetition-")
            ? history.copies
            : family?.id === "single-parity"
              ? history.detection
              : history.generic
    return (
        <>
            <TrailHeading>{match ? history.matchTitle : history.relatedTitle}</TrailHeading>
            <p>{history.story}</p>
            {family ? <strong className="text-sm">{family.name}</strong> : null}
            <RevealCard
                yours={author.via === "words" ? author.sentence : <YourSteps author={author} />}
                yoursLabel={history.youMade}
                theirWork={
                    <div className="grid gap-1">
                        <p className="text-sm">{history.theirGroups}</p>
                        <ul className="grid gap-1 font-mono text-sm">
                            {hammingPaperGroups.map((group) => (
                                <li key={group.join("")} className="flex gap-1">
                                    {group.map((square) => (
                                        <span
                                            key={square}
                                            className="grid size-5 place-items-center rounded bg-gold text-ink"
                                        >
                                            {square}
                                        </span>
                                    ))}
                                </li>
                            ))}
                        </ul>
                    </div>
                }
                inventor={inventor}
                source={{ href: hamming.source, label: history.paper }}
            />
            <p>{connection}</p>
            <details>
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                    {history.source}
                </summary>
                <p>{history.qr}</p>
                <div className="flex flex-wrap gap-x-4">
                    <a
                        className="inline-flex min-h-11 items-center text-accent underline"
                        href={reedSolomon.source}
                    >
                        {history.reed}
                    </a>
                    <a
                        className="inline-flex min-h-11 items-center text-accent underline"
                        href={qrCode.recoverySource}
                    >
                        {history.standard}
                    </a>
                </div>
            </details>
            {onNext ? (
                <Button type="button" onClick={onNext}>
                    {history.realLife}
                </Button>
            ) : null}
        </>
    )
}

const cardMessage = [0, 1, 0, 1] as const
type Turn =
    | { kind: "ready" }
    | { kind: "flipping"; spot?: number }
    | { kind: "found"; spot: number }

export function CardFlip({ author, onDone }: { author: Authored; onDone?: () => void }) {
    const [turn, setTurn] = useState<Turn>({ kind: "ready" })
    const cards = useRef<HTMLDivElement>(null)
    const announcement = useRef<HTMLParagraphElement>(null)
    const turnKind = turn.kind
    useEffect(() => {
        if (turnKind === "flipping") cards.current?.querySelector("button")?.focus()
        if (turnKind === "found") announcement.current?.focus()
    }, [turnKind])
    const spot = turn.kind === "ready" ? undefined : turn.spot
    const spots = spot === undefined ? [] : [spot]
    const result = runSmudge(makeInvention(author), { message: cardMessage, spots })
    const wasFound = turn.kind === "found" && result.located === turn.spot
    const cell = result.located
    return (
        <RealWorldCard
            title={life.title}
            source={{
                href: branches["torn-qr"]?.[0]?.source.url ?? cardTrick.activitySource,
                label: life.source
            }}
        >
            {(link) => (
                <>
                    <p>{life.setup}</p>
                    <div className="grid gap-1" ref={cards}>
                        <p className="text-sm font-semibold">{life.sample}</p>
                        <p className="text-sm text-ink-soft">{life.faces}</p>
                        <Strip
                            label={life.sample}
                            cells={result.seen}
                            card
                            onToggle={
                                turn.kind === "flipping"
                                    ? (i) =>
                                          setTurn({
                                              kind: "flipping",
                                              spot: spot === i ? undefined : i
                                          })
                                    : undefined
                            }
                            scratches={turn.kind === "found" && cell !== undefined ? [cell] : []}
                        />
                    </div>
                    {onDone && turn.kind === "ready" ? (
                        <Button type="button" onClick={() => setTurn({ kind: "flipping" })}>
                            {life.hide}
                        </Button>
                    ) : null}
                    {onDone && turn.kind === "flipping" ? (
                        <>
                            <p aria-live="polite">{life.hideHelp}</p>
                            <Button
                                type="button"
                                disabled={spot === undefined}
                                onClick={() => {
                                    if (spot !== undefined) setTurn({ kind: "found", spot })
                                }}
                            >
                                {life.show}
                            </Button>
                        </>
                    ) : null}
                    {turn.kind === "found" ? (
                        <>
                            <p
                                aria-live="polite"
                                ref={announcement}
                                tabIndex={-1}
                                className={
                                    wasFound
                                        ? "font-semibold text-green-800"
                                        : "font-semibold text-red-800"
                                }
                            >
                                {wasFound
                                    ? life.foundCard(turn.spot)
                                    : cell === undefined
                                      ? life.noGuess
                                      : life.wrongGuess(cell)}
                            </p>
                            <Button
                                type="button"
                                tone="quiet"
                                onClick={() => setTurn({ kind: "ready" })}
                            >
                                {life.tryAgain}
                            </Button>
                        </>
                    ) : null}
                    {link}
                    <Link to="/print/torn-qr" className={buttonVariants({ tone: "quiet" })}>
                        {life.print}
                    </Link>
                    {onDone && turn.kind === "found" ? (
                        <Button type="button" onClick={onDone}>
                            {life.finish}
                        </Button>
                    ) : null}
                </>
            )}
        </RealWorldCard>
    )
}
