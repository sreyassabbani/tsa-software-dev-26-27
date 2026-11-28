import { useMemo } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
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

    const dock = (
        <>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {blocks.map((block) => (
                    <button
                        key={block.id}
                        type="button"
                        onClick={() =>
                            onChange({
                                ...PRESET_TABLES[block.id as keyof typeof PRESET_TABLES]
                            })
                        }
                        className="min-h-11 rounded-tile border border-rule bg-paper px-3 py-2 text-left text-sm outline-none hover:bg-paper-deep focus-visible:ring-2 focus-visible:ring-accent"
                    >
                        <span className="block font-medium">{block.name}</span>
                        <span className="block text-ink-soft text-xs">{block.summary}</span>
                    </button>
                ))}
            </div>
            {blocker ? <p className="mt-2 text-ink-soft text-sm">{blocker}</p> : null}
            <Button width="full" className="mt-3" disabled={blocker !== undefined} onClick={onTest}>
                Send over the wire
            </Button>
        </>
    )

    return (
        <Screen top={<LabTopBar title="Shorter Messages" detail={era} />} dock={dock}>
            <section aria-labelledby="code-table" className="mt-2">
                <Kicker id="code-table">Typesetter’s tray (common letters first)</Kicker>
                <div className="mt-3 grid grid-cols-2 gap-x-4 border-rule border-t">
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
                                className="min-h-11 w-24 border-rule border-b bg-transparent px-1 text-right font-mono text-base tracking-widest outline-none focus:border-accent"
                            />
                        </label>
                    ))}
                </div>
            </section>

            <section aria-labelledby="wire-preview" className="paper-tape mt-6">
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
                        {measurements.map((m) => `${m.label}: ${m.value} ${m.unit}`).join(" · ")}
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
        </Screen>
    )
}
