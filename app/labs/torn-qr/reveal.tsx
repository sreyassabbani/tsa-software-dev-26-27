import { RevealCard } from "@/components/stage/reveal-card"
import { TrailHeading } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"
import { recognize } from "@/engine/recognition"
import { families, hamming, qrCode, reedSolomon } from "@/labs/torn-qr"
import { hammingPaperGroups } from "@/labs/torn-qr/history"
import { sentPositions } from "@/labs/torn-qr/sent-bits"
import { history } from "./script"
import { type Authored, makeInvention } from "./trail"
import { YourSteps } from "./trial"

export const inventor = { name: hamming.by, year: hamming.year }

function Groups({
    groups,
    yours = false
}: {
    groups: readonly (readonly number[])[]
    yours?: boolean
}) {
    return (
        <ul className="qr-reveal-groups grid gap-1 font-mono text-sm">
            {groups.map((group) => (
                <li key={group.join(",")} className="flex gap-1">
                    {group.map((square) => (
                        <span
                            key={square}
                            className={`grid size-6 place-items-center rounded font-semibold ${yours ? "bg-you-edge text-white" : "bg-gold text-ink"}`}
                        >
                            {square}
                        </span>
                    ))}
                </li>
            ))}
        </ul>
    )
}

export function QrReveal({ author, onNext }: { author: Authored; onNext?: () => void }) {
    const invention = makeInvention(author)
    const found = recognize(invention, families)
    const family = found.kind === "recognized" ? found.family : undefined
    const match = family?.id === "hamming-7-4"
    const groups = match
        ? sentPositions(invention)
              ?.filter(({ covers }) => covers.length === 3)
              .map(({ covers }) => covers.map((i) => i + 1))
        : undefined
    const connection = match
        ? history.exact
        : family?.id === "grid-parity"
          ? history.grid
          : family?.id.startsWith("repetition-")
            ? history.copies
            : invention.minDistance === 2
              ? history.detection
              : history.generic
    return (
        <>
            <TrailHeading>{match ? history.matchTitle : history.relatedTitle}</TrailHeading>
            <RevealCard
                yours={
                    groups ? (
                        <Groups groups={groups} yours />
                    ) : author.via === "words" ? (
                        author.sentence
                    ) : (
                        <YourSteps author={author} />
                    )
                }
                yoursLabel={groups ? history.yourGroups : history.youMade}
                theirWork={
                    <div className="grid gap-1">
                        <p className="text-sm">{history.theirGroups}</p>
                        <Groups groups={hammingPaperGroups} />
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
                <p>{history.story}</p>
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
