import { useMemo } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    type CodeTable,
    createInvention,
    measure,
    SAMPLE_COUNTS,
    SAMPLE_LETTERS,
    SAMPLE_NOTE,
    SYMBOLS
} from "@/labs/shorter-messages"

const BY_USE = [...SYMBOLS].sort((a, b) => SAMPLE_COUNTS[b] - SAMPLE_COUNTS[a])

export function CompressionWorkbench({
    table,
    era,
    knows,
    onChange,
    onTest
}: {
    table: CodeTable
    era: string
    knows: string
    onChange: (table: CodeTable) => void
    onTest: () => void
}) {
    const result = useMemo(() => createInvention(table), [table])
    // The shortest possible length waits for the verdict: next to a code nobody can read
    // back, it would look like the learner had already beaten it.
    const measurements =
        result.kind === "valid"
            ? measure(result.invention).filter(({ id }) => id !== "bit-limit")
            : []
    const previewBits = useMemo(() => {
        if (result.kind !== "valid") return ""
        return [...SAMPLE_LETTERS.slice(0, 28)]
            .map((ch) => table[ch] ?? "")
            .join("")
            .slice(0, 96)
    }, [result.kind, table])

    const updateSymbol = (sym: string, raw: string) => {
        const clean = raw.replace(/[^01]/g, "").slice(0, 8)
        onChange({ ...table, [sym]: clean })
    }

    const blocker = result.kind === "invalid" ? result.reason : undefined

    const dock = (
        <div className="workbench-actions">
            {blocker ? (
                <output aria-live="polite" className="text-ink-soft text-sm">
                    {blocker}
                </output>
            ) : null}
            <Button width="full" disabled={blocker !== undefined} onClick={onTest}>
                Send it
            </Button>
        </div>
    )

    return (
        <Screen width="wide" top={<LabTopBar title="Shorter Messages" detail={era} />} dock={dock}>
            <h1 className="editorial-title">Give each letter its bits</h1>
            <p className="mt-3 max-w-prose text-[length:var(--text-body)] text-ink-soft leading-relaxed">
                A bit is a 0 or a 1. Type some for each letter. They arrive in one long run with no
                gaps, and the receiver has to work out where each letter ends.
            </p>
            <div className="workbench">
                <section aria-labelledby="code-table">
                    <Kicker id="code-table">Letters, most used first</Kicker>
                    <div className="code-table mt-4">
                        {BY_USE.map((sym) => (
                            <label
                                key={sym}
                                className="flex items-center justify-between gap-2 border-rule border-b py-1.5"
                            >
                                <span className="whitespace-nowrap font-mono text-sm">
                                    <strong>{sym}</strong>{" "}
                                    <span className="text-ink-soft text-xs">
                                        used {SAMPLE_COUNTS[sym]}×
                                    </span>
                                </span>
                                <input
                                    aria-label={`Code for ${sym}`}
                                    value={table[sym] ?? ""}
                                    onChange={(e) => updateSymbol(sym, e.target.value)}
                                    inputMode="numeric"
                                    maxLength={8}
                                    placeholder="0s, 1s"
                                    className="field min-w-0 max-w-28 text-right font-mono tracking-wide"
                                />
                            </label>
                        ))}
                    </div>
                </section>

                <div className="workbench-evidence">
                    <section aria-labelledby="wire-preview" className="paper-tape">
                        <Kicker id="wire-preview">What the receiver gets</Kicker>
                        <p className="mt-2 break-all font-mono text-sm leading-relaxed">
                            {previewBits || "Type 0s and 1s for each letter."}
                            {previewBits ? (
                                <span className="text-ink-soft">
                                    … and so on, for {SAMPLE_LETTERS.length} letters
                                </span>
                            ) : null}
                        </p>
                        <p className="mt-2 break-words font-mono text-ink-soft text-xs">
                            {SAMPLE_NOTE}
                        </p>
                        {measurements.length > 0 ? (
                            <p className="mt-2 font-mono text-ink-soft text-xs">
                                {measurements
                                    .map((m) => `${m.label}: ${m.value} ${m.unit}`)
                                    .join(" · ")}
                            </p>
                        ) : null}
                    </section>

                    <div className="mt-6 mb-2">
                        <AdversaryLine
                            era={era}
                            line="I’ll look for two messages that come out as the same bits."
                            knows={knows}
                        />
                    </div>
                </div>
            </div>
        </Screen>
    )
}
