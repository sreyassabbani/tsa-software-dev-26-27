import { useState } from "react"
import { Button } from "@/components/ui/button"
import { type ClapRule, createClapRule } from "@/labs/clap-patterns"
import { editor } from "./script"

export function HandEditor({ onSubmit }: { onSubmit: (rule: ClapRule) => void }) {
    const [kind, setKind] = useState("")
    const [a, setA] = useState("")
    const [b, setB] = useState("")
    const [c, setC] = useState("")
    const [d, setD] = useState("")
    const number = (v: string) => (v.trim() === "" ? undefined : Number(v))
    const oneBasedStart = (v: string) => {
        const n = number(v)
        return n === undefined ? undefined : n - 1
    }
    const operand = (v: string) => (v === "claps" || v === "beats" ? v : number(v))
    const input =
        kind === "stride"
            ? { kind, start: oneBasedStart(a), every: number(b) }
            : kind === "gaps"
              ? {
                    kind,
                    start: oneBasedStart(a),
                    pattern: b.trim() ? b.split(",").map((v) => Number(v.trim())) : []
                }
              : kind === "counter"
                ? {
                      kind,
                      start: number(a),
                      add: operand(b),
                      threshold: operand(c),
                      subtract: operand(d)
                  }
                : kind === "rounded"
                  ? { kind, rounding: a, offset: number(b) ?? 0 }
                  : { kind, maxRounds: number(a) }
    const made = createClapRule(input)
    const ready =
        made.kind === "valid" &&
        (kind !== "pair" || a !== "") &&
        (kind !== "counter" || Boolean(b && c && d))
    const fieldClass = "min-h-11 rounded-tile border-2 border-rule bg-white px-3"
    const field = (label: string, value: string, change: (s: string) => void, hint?: string) => (
        <label className="grid gap-1 text-sm font-semibold">
            {label}
            <input
                className={fieldClass}
                placeholder={hint}
                value={value}
                onChange={(event) => change(event.target.value)}
            />
        </label>
    )
    const countChoice = (label: string, value: string, change: (s: string) => void) => (
        <label className="grid gap-1 text-sm font-semibold">
            {label}
            <select
                className={fieldClass}
                value={value}
                onChange={(event) => change(event.target.value)}
            >
                <option value="">{editor.choose}</option>
                <option value="claps">{editor.clapCount}</option>
                <option value="beats">{editor.beatCount}</option>
                {[1, 2, 3, 4, 5, 8, 13].map((n) => (
                    <option key={n} value={String(n)}>
                        {n}
                    </option>
                ))}
            </select>
        </label>
    )
    return (
        <div className="grid gap-3 rounded-tile border-2 border-rule bg-surface p-3">
            <label className="grid gap-1 text-sm font-semibold">
                {editor.way}
                <select
                    className={fieldClass}
                    value={kind}
                    onChange={(event) => {
                        setKind(event.target.value)
                        setA(event.target.value === "counter" ? "0" : "1")
                        setB("")
                        setC("")
                        setD("")
                    }}
                >
                    <option value="">{editor.choose}</option>
                    <option value="stride">{editor.stride}</option>
                    <option value="gaps">{editor.gaps}</option>
                    <option value="counter">{editor.counter}</option>
                    <option value="rounded">{editor.rounded}</option>
                    <option value="pair">{editor.pair}</option>
                </select>
            </label>
            {kind === "stride" && (
                <>
                    {field(editor.firstBeat, a, setA, "1")}
                    {field(editor.everyBeats, b, setB, "3")}
                </>
            )}
            {kind === "gaps" && (
                <>
                    {field(editor.firstBeat, a, setA, "1")}
                    {field(editor.gapList, b, setB, "3, 3, 2")}
                </>
            )}
            {kind === "counter" && (
                <>
                    {field(editor.startTally, a, setA, "0")}
                    {countChoice(editor.addEachBeat, b, setB)}
                    {countChoice(editor.clapAt, c, setC)}
                    {countChoice(editor.takeAway, d, setD)}
                </>
            )}
            {kind === "rounded" && (
                <>
                    <label className="grid gap-1 text-sm font-semibold">
                        {editor.rounding}
                        <select
                            className={fieldClass}
                            value={a}
                            onChange={(event) => setA(event.target.value)}
                        >
                            <option value="">{editor.choose}</option>
                            <option value="floor">{editor.down}</option>
                            <option value="round">{editor.nearest}</option>
                            <option value="ceil">{editor.up}</option>
                        </select>
                    </label>
                    {field(editor.shiftBy, b, setB, "0")}
                </>
            )}
            {kind === "pair" && field(editor.rounds, a, setA, "3")}
            <Button
                disabled={!ready}
                onClick={() => {
                    if (made.kind === "valid") onSubmit(made.rule)
                }}
            >
                {editor.submit}
            </Button>
        </div>
    )
}
