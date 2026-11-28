import { useMemo, useState } from "react"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { compressText, deflate } from "@/labs/shorter-messages"

const DEFAULT_TEXT = "Every ZIP file, PNG image, and web page uses Huffman coding under the hood."

export function CompressionLife({ onDone, onRetry }: { onDone: () => void; onRetry: () => void }) {
    const [text, setText] = useState(DEFAULT_TEXT)
    const stats = useMemo(() => compressText(text), [text])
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
                        Edit your code table again
                    </Button>
                </div>
            }
        >
            <Kicker>Where it runs today</Kicker>
            <h2 className="mt-3 font-semibold text-[26px] leading-tight tracking-tight">
                ZIP files, PNG images, and gzip
            </h2>
            <p className="mt-3 text-[16px] text-ink-soft leading-snug">
                Paste or type anything below. This runs David Huffman’s exact 1952 tree builder on
                your characters and compares it against fixed 8-bit ASCII.
            </p>

            <div className="mt-4">
                <textarea
                    rows={3}
                    aria-label="Text to compress"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full rounded-tile border border-rule bg-paper p-3 font-mono text-sm leading-relaxed outline-none focus:border-accent"
                />
                <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
                    <div className="rounded-tile border border-rule p-2.5">
                        <span className="block text-ink-soft">8-bit ASCII</span>
                        <strong className="mt-1 block text-base">{stats.rawBits} b</strong>
                    </div>
                    <div className="rounded-tile border border-rule p-2.5">
                        <span className="block text-ink-soft">Huffman</span>
                        <strong className="mt-1 block text-base">{stats.huffmanBits} b</strong>
                    </div>
                    <div className="rounded-tile border border-rule p-2.5">
                        <span className="block text-ink-soft">Saved</span>
                        <strong className="mt-1 block text-base text-pass">{savedPct}%</strong>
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
