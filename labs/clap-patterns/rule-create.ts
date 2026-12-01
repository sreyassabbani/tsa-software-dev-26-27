import type { ClapRule } from "./rule"
export type ClapRuleResult =
    | { readonly kind: "valid"; readonly rule: ClapRule }
    | { readonly kind: "invalid"; readonly reason: string }
const integer = (x: unknown, min: number, max: number) =>
    typeof x === "number" && Number.isInteger(x) && x >= min && x <= max
const counterValue = (x: unknown) =>
    x === undefined || x === "beats" || x === "claps" || integer(x, 1, 16)
export function createClapRule(input: unknown): ClapRuleResult {
    if (!input || typeof input !== "object" || Array.isArray(input))
        return { kind: "invalid", reason: "Give an instruction first." }
    const v = input as Record<string, unknown>
    const keys = (allowed: string[]) => Object.keys(v).every((key) => allowed.includes(key))
    let valid = false
    if (v.kind === "stride")
        valid =
            keys(["kind", "start", "every"]) && integer(v.start, 0, 15) && integer(v.every, 1, 16)
    if (v.kind === "counter")
        valid =
            keys(["kind", "start", "add", "threshold", "subtract"]) &&
            integer(v.start, 0, 15) &&
            counterValue(v.add) &&
            counterValue(v.threshold) &&
            counterValue(v.subtract)
    if (v.kind === "gaps")
        valid =
            keys(["kind", "start", "pattern"]) &&
            integer(v.start, 0, 15) &&
            Array.isArray(v.pattern) &&
            v.pattern.length > 0 &&
            v.pattern.length <= 16 &&
            v.pattern.every((n: unknown) => integer(n, 1, 16))
    if (v.kind === "rounded")
        valid =
            keys(["kind", "rounding", "offset"]) &&
            ["floor", "round", "ceil"].includes(String(v.rounding)) &&
            typeof v.offset === "number" &&
            Number.isFinite(v.offset) &&
            Math.abs(v.offset) <= 16
    if (v.kind === "pair")
        valid =
            keys(["kind", "maxRounds"]) &&
            (v.maxRounds === undefined || integer(v.maxRounds, 0, 16))
    if (!valid) return { kind: "invalid", reason: "Check the instruction and its numbers." }
    const copy = {
        ...v,
        ...(Array.isArray(v.pattern) ? { pattern: Object.freeze([...v.pattern]) } : {})
    }
    return { kind: "valid", rule: Object.freeze(copy) as ClapRule }
}
