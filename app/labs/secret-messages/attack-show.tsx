import { useEffect, useRef, useState } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { Tally } from "@/components/stage/tally"
import { countOccurrences, rankCounts } from "@/engine/counting"
import type { Outcome } from "./judge"
import { formatScrambled, inLayout } from "./rule-view"

/** count → find → read. Each phase is a step of the real attack, not decoration. */
type Phase = "count" | "find" | "read" | "done"
const PHASE_MS = { count: 1100, find: 1300 } as const
const WORD_MS = 70
const SHOWN = 140

function reducedMotion() {
    return (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
}

/**
 * Five-letter groups, the way cipher telegrams were sent. The window starts a
 * group before the first repeat, so the chunk the adversary found is on screen.
 */
function groups(letters: string, highlight?: string, focus?: string) {
    const marked = new Set<number>()
    if (highlight) {
        for (
            let at = letters.indexOf(highlight);
            at !== -1;
            at = letters.indexOf(highlight, at + 1)
        ) {
            for (let i = 0; i < highlight.length; i++) marked.add(at + i)
        }
    }
    const out: { at: number; char: string; marked: boolean; gap: boolean }[] = []
    const first = focus ? letters.indexOf(focus) : -1
    const start = first > 0 ? Math.max(0, Math.floor(first / 5) * 5 - 5) : 0
    for (let i = start; i < Math.min(letters.length, start + 100); i++) {
        out.push({ at: i, char: letters[i] as string, marked: marked.has(i), gap: i % 5 === 4 })
    }
    return out
}

/**
 * The adversary attacking the learner's own ciphertext, live. It plays the
 * phases once, then holds still on what it found so a judge can ask about it.
 */
export function AttackShow({
    text,
    ciphertext,
    outcome,
    era,
    knows,
    settled = false,
    onDone
}: {
    text: string
    ciphertext: string
    outcome: Outcome
    era: string
    knows: string
    settled?: boolean
    onDone?: () => void
}) {
    const [phase, setPhase] = useState<Phase>(settled ? "done" : "count")
    const [wordsRead, setWordsRead] = useState(0)
    // Bars start empty and grow, so the counting is something you watch happen.
    const [grown, setGrown] = useState(settled)
    const broken = outcome.kind === "broken" ? outcome : undefined
    const plain = broken ? inLayout(text, broken.evidence.plaintext).slice(0, SHOWN) : ""
    const scrambled = formatScrambled(text, ciphertext).slice(0, SHOWN)
    const scrambledWords = scrambled.split(" ")
    const words = plain.split(" ")
    const wordSlots = Array.from(
        { length: Math.max(scrambledWords.length, words.length) },
        (_, at) => ({
            at,
            plain: words[at] ?? "",
            scrambled: scrambledWords[at] ?? ""
        })
    )

    useEffect(() => {
        const timer = setTimeout(() => setGrown(true), 60)
        return () => clearTimeout(timer)
    }, [])

    useEffect(() => {
        if (settled || reducedMotion()) {
            setPhase("done")
            setWordsRead(words.length)
            return
        }
        const timers = [
            setTimeout(() => setPhase("find"), PHASE_MS.count),
            setTimeout(() => setPhase(broken ? "read" : "done"), PHASE_MS.count + PHASE_MS.find)
        ]
        return () => timers.forEach(clearTimeout)
    }, [settled, broken, words.length])

    useEffect(() => {
        if (phase !== "read") return
        if (wordsRead >= words.length) {
            setPhase("done")
            return
        }
        const timer = setTimeout(() => setWordsRead((n) => n + 1), WORD_MS)
        return () => clearTimeout(timer)
    }, [phase, wordsRead, words.length])

    // Report the end exactly once, even if the parent hands over a new callback.
    const reported = useRef(false)
    useEffect(() => {
        if (phase === "done" && !reported.current) {
            reported.current = true
            onDone?.()
        }
    }, [phase, onDone])

    const counts = rankCounts(
        countOccurrences(ciphertext.includes(" ") ? ciphertext.split(" ") : ciphertext)
    )
        .slice(0, 8)
        .map(({ item, count }) => ({ label: item, count: grown ? count : 0 }))
    const evidence = broken?.evidence
    const chunk = evidence?.kind === "kasiski" ? evidence.repeats[0] : undefined
    const showFound = phase !== "count"

    const line = !showFound
        ? "Counting your letters."
        : evidence?.kind === "letter-counting"
          ? `Your most common symbol is ${evidence.frequency.symbol}. Probably ${evidence.frequency.firstGuess}.`
          : evidence?.kind === "captured-instructions"
            ? `I have your instructions. ${evidence.used.join(" ")}`
            : evidence?.kind === "transposition"
              ? `Letter counts look just like English. Wrapped across ${evidence.columns} columns, the words line up.`
              : evidence?.kind === "decoys"
                ? `Every ${evidence.every + 1}th letter is filler (${evidence.sampleDecoys}). Strip them out and it reads.`
                : chunk && evidence?.kind === "kasiski"
                  ? `${chunk.chunk} shows up again ${chunk.spacing} letters later. Your key is ${evidence.period} letters long.`
                  : evidence?.kind === "autokey"
                    ? `Your message is its own key. I guessed the start, ${evidence.primer}, and the rest followed.`
                    : ciphertext.includes(" ")
                      ? "The symbol counts look flat—no single symbol gives E away."
                      : "Nothing I know how to do reads this."

    return (
        <div className="flex flex-col gap-5">
            <AdversaryLine era={era} knows={knows} line={line} />
            {evidence?.kind === "kasiski" ? (
                <p className="font-mono text-[15px] leading-relaxed">
                    <span className="sr-only">Your scrambled message: </span>
                    {groups(ciphertext, showFound ? chunk?.chunk : undefined, chunk?.chunk).map(
                        (g) => (
                            <span
                                key={g.at}
                                className={g.marked ? "rounded-sm bg-accent text-paper" : undefined}
                            >
                                {g.char}
                                {g.gap ? " " : ""}
                            </span>
                        )
                    )}
                </p>
            ) : (
                <Tally
                    entries={counts}
                    highlight={showFound ? counts[0]?.label : undefined}
                    caption="Your most common symbols, counted across the whole message."
                />
            )}
            {broken ? (
                <p
                    aria-live="polite"
                    className="break-words font-mono text-[15px] uppercase leading-relaxed"
                >
                    {wordSlots.map((slot) => (
                        <span
                            key={slot.at}
                            className={slot.at < wordsRead ? "text-accent" : "text-ink-soft"}
                        >
                            {slot.at < wordsRead ? slot.plain : slot.scrambled}{" "}
                        </span>
                    ))}
                </p>
            ) : null}
        </div>
    )
}
