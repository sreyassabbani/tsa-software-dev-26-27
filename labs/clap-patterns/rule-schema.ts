export type ClapDetailKey =
    | "clap-count"
    | "gap-pattern"
    | "starting-beat"
    | "counter-step"
    | "counter-threshold"
    | "counter-subtract"
    | "rounding"
    | "offset"
    | "rounds"
const number = { type: "number" }
const choice = (...values: string[]) => ({ type: "string", enum: values })
const counter = { anyOf: [number, choice("claps", "beats")] }
const variant = (kind: string, properties: Record<string, unknown>, optional: string[] = []) => ({
    type: "object",
    properties: { kind: { const: kind }, ...properties },
    required: ["kind", ...Object.keys(properties).filter((key) => !optional.includes(key))],
    additionalProperties: false
})
export const clapRuleJsonSchema = {
    anyOf: [
        variant("stride", { start: number, every: number }),
        variant("counter", { start: number, add: counter, threshold: counter, subtract: counter }, [
            "add",
            "threshold",
            "subtract"
        ]),
        variant("gaps", { start: number, pattern: { type: "array", items: number } }),
        variant("rounded", { rounding: choice("floor", "round", "ceil"), offset: number }),
        variant("pair", { maxRounds: number }, ["maxRounds"])
    ]
} as const
