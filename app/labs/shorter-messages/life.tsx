/**
 * The closing screen: the learner types any text and sees what the 1952 method
 * saves on it, next to where it runs today (ZIP, PNG, gzip). It works on their
 * own words so the payoff is real, not a sample.
 */
import { useMemo, useState } from "react"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { compressText, deflate } from "@/labs/shorter-messages"

const DEFAULT_TEXT = "Type anything here to see how many bits it takes."

export function CompressionLife({ onDone, onRetry }: { onDone: () => void; onRetry: () => void }) {
    const [text, setText] = useState(DEFAULT_TEXT)
    const stats = useMemo(() => compressText(text), [text])
    // Past 256 different characters a code can need more than 8 bits each; show 0%, not a negative.
    const savedPct =
        stats.rawBits > 0
            ? Math.max(0, Math.round(((stats.rawBits - stats.huffmanBits) / stats.rawBits) * 100))
            : 0

    return (
        <Screen
            top={<LabTopBar title="Shorter Messages" detail="Real world" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onDone}>
                        Done
                    </Button>
                    <Button tone="bare" width="full" onClick={onRetry}>
                        Change your codes
                    </Button>
                </div>
            }
        >
            <Kicker>Where it runs today</Kicker>
            <h2 className="editorial-sub mt-2">Inside every ZIP file and PNG image</h2>
            <p className="mt-3 text-[15px] text-ink-soft leading-relaxed">
                ZIP, PNG and gzip files shrink their data with DEFLATE (RFC 1951), which combines a
                repeat-finder called LZ77 with Huffman’s 1952 method. Type below to try the Huffman
                half. It counts your letters, builds Huffman’s codes for them, and compares that
                with storing every character in 8 bits, the way plain text usually is.
            </p>

            <div className="paper-slip mt-4">
                <textarea
                    rows={3}
                    aria-label="Text to compress"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="field font-mono leading-relaxed"
                />
                <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
                    <div>
                        <span className="block text-ink-soft">8 bits each</span>
                        <strong className="mt-0.5 block text-base">{stats.rawBits} bits</strong>
                    </div>
                    <div>
                        <span className="block text-ink-soft">Huffman</span>
                        <strong className="mt-0.5 block text-base">{stats.huffmanBits} bits</strong>
                    </div>
                    <div>
                        <span className="block text-ink-soft">Saved</span>
                        <strong className="mt-0.5 block text-base text-pass">{savedPct}%</strong>
                    </div>
                </div>
                {stats.encodedPreview ? (
                    <p className="mt-3 break-all font-mono text-ink-soft text-xs">
                        {stats.encodedPreview}
                        {stats.huffmanBits > stats.encodedPreview.length ? "…" : ""}
                    </p>
                ) : null}
            </div>

            <p className="mt-4 font-mono text-ink-soft text-xs">Source: {deflate.label}</p>
        </Screen>
    )
}
