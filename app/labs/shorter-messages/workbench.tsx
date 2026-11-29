import { useMemo } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { ChoiceButton } from "@/components/ui/choice-button"
import {
    blocks,
    type CodeTable,
    createInvention,
    measure,
    PRESET_TABLES,
    SAMPLE_COUNTS,
    SAMPLE_LETTERS,
    SYMBOLS
} from "@/labs/shorter-messages"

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
    const measurements = result.kind === "valid" ? measure(result.invention) : []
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

    const controls = (
        <div className="choice-grid">
            {blocks.map((block) => (
                <ChoiceButton
                    key={block.id}
                    type="button"
                    onClick={() =>
                        onChange({
                            ...PRESET_TABLES[block.id as keyof typeof PRESET_TABLES]
                        })
                    }
                    description={block.summary}
                >
                    {block.name}
                </ChoiceButton>
            ))}
        </div>
    )

    const dock = (
        <div className="workbench-actions">
            {blocker ? <output className="text-ink-soft text-sm">{blocker}</output> : null}
            <Button width="full" disabled={blocker !== undefined} onClick={onTest}>
                Send over the wire
            </Button>
        </div>
    )

    return (
        <Screen width="wide" top={<LabTopBar title="Shorter Messages" detail={era} />} dock={dock}>
            <h1 className="editorial-title">Build a shorter code</h1>
            <div className="workbench">
                <section aria-labelledby="code-table">
                    <Kicker id="code-table">Typesetter’s tray (common letters first)</Kicker>
                    <div className="mt-3">{controls}</div>
                    <div className="code-table mt-4">
                        {SYMBOLS.map((sym) => (
                            <label
                                key={sym}
                                className="flex items-center justify-between gap-2 border-rule border-b py-1.5"
                            >
                                <span className="font-mono text-sm">
                                    <strong>{sym}</strong>{" "}
                                    <span className="text-ink-soft text-xs">
                                        ({SAMPLE_COUNTS[sym]})
                                    </span>
                                </span>
                                <input
                                    aria-label={`Code for ${sym}`}
                                    value={table[sym] ?? ""}
                                    onChange={(e) => updateSymbol(sym, e.target.value)}
                                    inputMode="numeric"
                                    maxLength={8}
                                    placeholder="01"
                                    className="field max-w-28 text-right font-mono tracking-wide"
                                />
                            </label>
                        ))}
                    </div>
                </section>

                <div className="workbench-evidence">
                    <section aria-labelledby="wire-preview" className="paper-tape">
                        <Kicker id="wire-preview">Telegraph tape (no pauses)</Kicker>
                        <p className="mt-2 break-all font-mono text-sm leading-relaxed">
                            {previewBits || "Enter 0s and 1s for every letter above."}
                            {previewBits ? (
                                <span className="text-ink-soft">
                                    … ({SAMPLE_LETTERS.length} letters from the 1917 telegram)
                                </span>
                            ) : null}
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
                            line="Send it. I’ll try to find two words that sound identical."
                            knows={knows}
                        />
                    </div>
                </div>
            </div>
        </Screen>
    )
}
