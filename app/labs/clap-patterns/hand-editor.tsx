import { useState } from "react"
import { Button } from "@/components/ui/button"
import { type ClapRule, createClapRule } from "@/labs/clap-patterns"

export function HandEditor({ onSubmit }: { onSubmit: (rule: ClapRule) => void }) {
    const [kind, setKind] = useState("")
    const [a, setA] = useState("")
    const [b, setB] = useState("")
    const [c, setC] = useState("")
    const [d, setD] = useState("")
    const number = (v: string) => (v.trim() === "" ? undefined : Number(v))
    const operand = (v: string) => (v === "claps" || v === "beats" ? v : number(v))
    const input =
        kind === "stride"
            ? { kind, start: number(a), every: number(b) }
            : kind === "gaps"
              ? {
                    kind,
                    start: number(a),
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
                  ? { kind, rounding: a, offset: number(b) }
                  : { kind, maxRounds: number(a) }
    const made = createClapRule(input)
    const ready =
        made.kind === "valid" &&
        (kind !== "pair" || a !== "") &&
        (kind !== "counter" || Boolean(b && c && d))
    const field = (label: string, value: string, change: (s: string) => void) => (
        <label className="grid gap-1">
            {label}
            <input
                className="min-h-11 rounded-tile border-2 border-rule px-2"
                value={value}
                onChange={(event) => change(event.target.value)}
            />
        </label>
    )
    return (
        <div className="grid gap-3">
            <label className="grid gap-1">
                What will you do?
                <select
                    className="min-h-11 rounded-tile border-2 border-rule bg-white"
                    value={kind}
                    onChange={(event) => {
                        setKind(event.target.value)
                        setA("")
                        setB("")
                        setC("")
                        setD("")
                    }}
                >
                    <option value="">Choose</option>
                    <option value="stride">Count between claps</option>
                    <option value="gaps">Repeat gaps</option>
                    <option value="counter">Keep a count</option>
                    <option value="rounded">Round positions</option>
                    <option value="pair">Group marks</option>
                </select>
            </label>
            {kind === "stride" && (
                <>
                    {field("Start at", a, setA)}
                    {field("Every how many beats?", b, setB)}
                </>
            )}
            {kind === "gaps" && (
                <>
                    {field("Start at", a, setA)}
                    {field("Gaps, separated by commas", b, setB)}
                </>
            )}
            {kind === "counter" && (
                <>
                    {field("Start count", a, setA)}
                    {field("Add (number, claps, or beats)", b, setB)}
                    {field("Clap at (number, claps, or beats)", c, setC)}
                    {field("Subtract (number, claps, or beats)", d, setD)}
                </>
            )}
            {kind === "rounded" && (
                <>
                    <label>
                        Round{" "}
                        <select
                            className="min-h-11 border-2 border-rule"
                            value={a}
                            onChange={(event) => setA(event.target.value)}
                        >
                            <option value="">Choose</option>
                            <option value="floor">Down</option>
                            <option value="round">Nearest</option>
                            <option value="ceil">Up</option>
                        </select>
                    </label>
                    {field("Offset", b, setB)}
                </>
            )}
            {kind === "pair" && field("Number of rounds", a, setA)}
            <Button
                disabled={!ready}
                onClick={() => {
                    if (made.kind === "valid") onSubmit(made.rule)
                }}
            >
                Try it
            </Button>
        </div>
    )
}
