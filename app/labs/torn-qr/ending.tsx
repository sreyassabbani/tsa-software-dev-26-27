import { Link } from "@tanstack/react-router"
import { ArrowRight, Check, CircleHelp, LayoutGrid, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { cardTrick } from "@/labs/torn-qr"
import { runSmudge } from "@/labs/torn-qr/smudge"
import { PossibleSquares } from "./read-evidence"
import { life } from "./script"
import { Strip } from "./strip"
import { type Authored, makeInvention } from "./trail"

const cardMessage = [0, 1, 0, 1] as const
const source = { href: cardTrick.activitySource, label: life.source }
type Turn = { kind: "ready" } | { kind: "flipping"; spot?: number }

export function CardFlip({
    author,
    onDone
}: {
    author: Authored
    onDone?: (spot: number) => void
}) {
    const [turn, setTurn] = useState<Turn>({ kind: "ready" })
    const cards = useRef<HTMLDivElement>(null)
    const flipping = turn.kind === "flipping"
    useEffect(() => {
        if (flipping) cards.current?.querySelector("button")?.focus()
    }, [flipping])

    const spot = flipping ? turn.spot : undefined
    const spots = spot === undefined ? [] : [spot]
    const result = runSmudge(makeInvention(author), { message: cardMessage, spots })
    return (
        <RealWorldCard title={life.title} source={source}>
            {() => (
                <>
                    <p>{flipping ? life.hideHelp : life.setup}</p>
                    <div className="grid gap-1" ref={cards}>
                        <p className="text-sm font-semibold">{life.sample}</p>
                        <p className="mb-1 text-sm text-ink-soft">{life.faces}</p>
                        <Strip
                            label={life.sample}
                            cells={result.seen}
                            card
                            onToggle={
                                flipping
                                    ? (i) =>
                                          setTurn({
                                              kind: "flipping",
                                              spot: spot === i ? undefined : i
                                          })
                                    : undefined
                            }
                        />
                    </div>
                    {onDone ? (
                        flipping ? (
                            <Button
                                type="button"
                                disabled={spot === undefined}
                                onClick={() => {
                                    if (spot !== undefined) onDone(spot)
                                }}
                            >
                                {life.show}
                            </Button>
                        ) : (
                            <Button type="button" onClick={() => setTurn({ kind: "flipping" })}>
                                {life.hide}
                            </Button>
                        )
                    ) : null}
                </>
            )}
        </RealWorldCard>
    )
}

export function CardFlipResult({
    author,
    spot,
    active
}: {
    author: Authored
    spot: number
    active: boolean
}) {
    const result = runSmudge(makeInvention(author), { message: cardMessage, spots: [spot] })
    const found = result.located === spot
    const noticed = result.outcome === "noticed"
    const Icon = found ? Check : noticed ? CircleHelp : X
    const outcome = found ? life.foundCard(spot) : noticed ? life.noticed : life.noGuess
    const color = found ? "text-green-800" : noticed ? "text-amber-900" : "text-red-800"
    return (
        <RealWorldCard title={life.finishTitle} source={source}>
            {(link) => (
                <>
                    <Strip label={life.sample} cells={result.seen} card scratches={[spot]} />
                    <div className="grid gap-2 rounded-tile bg-paper-deep p-3">
                        <p className={`flex items-center gap-2 font-semibold ${color}`}>
                            <Icon size={20} aria-hidden="true" className="shrink-0" />
                            {outcome}
                        </p>
                        {result.possibleSpots.length ? (
                            <PossibleSquares spots={result.possibleSpots} />
                        ) : null}
                    </div>
                    {active ? (
                        <div className="flex flex-wrap gap-3">
                            <Link
                                to="/tracks/$trackId"
                                params={{ trackId: "qr-codes" }}
                                className={buttonVariants()}
                            >
                                {life.map}
                                <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                            <Link to="/" className={buttonVariants({ tone: "quiet" })}>
                                <LayoutGrid size={18} aria-hidden="true" />
                                {life.finish}
                            </Link>
                        </div>
                    ) : null}
                    <details>
                        <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                            {life.more}
                        </summary>
                        {link}
                        <Link
                            to="/print/torn-qr"
                            className="inline-flex min-h-11 items-center text-sm text-accent underline underline-offset-4"
                        >
                            {life.print}
                        </Link>
                    </details>
                </>
            )}
        </RealWorldCard>
    )
}
