/**
 * Times the whole arsenal over generated rules and prints the slowest.
 * `devenv shell -- bun scripts/bench-telegram.ts [rules]`. Not part of CI.
 */
import { createRandom, type Random } from "../engine/random"
import { arsenal } from "../labs/secret-messages/arsenal"
import { alphabet } from "../labs/secret-messages/cipher"
import { createInventionFromRule } from "../labs/secret-messages/invention"
import * as make from "../labs/secret-messages/rule.fixtures"
import { telegram } from "../labs/secret-messages/telegram"

const random = createRandom(2026)
const pick = <T>(from: readonly T[], r: Random = random) => from[r.int(from.length)] as T
const mixed = (seed: number) => {
    const r = createRandom(seed)
    const left = [...alphabet]
    const to = [...alphabet].map(() => left.splice(r.int(left.length), 1)[0] as string)
    return make.replace(Object.fromEntries([...alphabet].map((l, i) => [l, to[i] as string])))
}

const words = ["KEY", "LEMON", "ORANGE", "LEMONADESTANDS"]
const pool: readonly (() => object)[] = [
    () => make.fixed(1 + random.int(25)),
    () => make.climb(pick(["message", "word"] as const), random.int(26), 1 + random.int(25)),
    () => make.keyword(pick(words)),
    () => make.keyword(pick(words), "message"),
    () => make.keyword(pick(words), "scrambled"),
    () => mixed(random.int(1000)),
    () => make.reversedAlphabet,
    () => make.backwards,
    () => make.wordsBackwards,
    () => make.columns(2 + random.int(11)),
    () => make.extras(1 + random.int(8)),
    () => make.randomKey,
    () => make.symbols
]

// The slowest shapes seen so far are always timed.
const fixed: object[][] = [
    [make.keyword("KEY", "message"), make.fixed(3), make.columns(7)],
    [make.columns(5), make.keyword("KEY", "message"), make.extras(4)],
    [mixed(1), make.columns(5), make.extras(4)],
    [mixed(1), make.extras(3), make.extras(5)],
    [make.climb("message"), mixed(1)],
    [make.keyword("KEY"), make.keyword("LEMON")],
    [make.columns(5), make.keyword("LEMONADESTANDS")],
    [make.randomKey, make.columns(5), make.extras(4)]
]

const wanted = Number(process.argv[2] ?? 300)
const rules = [...fixed]
while (rules.length < wanted + fixed.length) {
    rules.push(Array.from({ length: 1 + random.int(4) }, () => pick(pool)()))
}

const timed: { ms: number; verdict: string; steps: string }[] = []
for (const steps of rules) {
    let made: ReturnType<typeof createInventionFromRule>
    try {
        made = createInventionFromRule(telegram, make.rule(...steps))
    } catch {
        continue
    }
    if (made.kind !== "valid") continue
    const start = performance.now()
    const result = arsenal.attack(made.invention, 3000)
    const ms = performance.now() - start
    const verdict = result.kind === "broken" ? `${result.technique.year}` : "survived"
    timed.push({ ms, verdict, steps: JSON.stringify(steps.map(name)) })
}

function name(step: object): string {
    const { kind, ...rest } = step as { kind: string; amount?: Record<string, unknown> }
    if (kind === "move")
        return Object.values(rest.amount ?? {})
            .slice(0, 4)
            .join(":")
    if (kind === "replace") return "table"
    return [kind, ...Object.values(rest)].join(":")
}

if (process.argv.includes("--verdicts")) {
    for (const { steps, verdict } of timed) console.log(`${verdict}\t${steps}`)
}
timed.sort((a, b) => b.ms - a.ms)
const at = (share: number) => timed[Math.floor(timed.length * share)]?.ms.toFixed(0)
console.log(`${timed.length} rules; median ${at(0.5)} ms, 95th ${at(0.05)} ms, slowest:`)
for (const { ms, verdict, steps } of timed.slice(0, 15)) {
    console.log(`${ms.toFixed(0).padStart(5)} ms  ${verdict.padEnd(8)} ${steps}`)
}
const budgetArg = process.argv.find((arg) => arg.startsWith("--assert-under="))
if (budgetArg) {
    const budgetMs = Number(budgetArg.slice("--assert-under=".length))
    const slowest = timed[0]
    if (slowest && slowest.ms > budgetMs) {
        console.error(`Slowest attack ${slowest.ms.toFixed(1)} ms exceeded ${budgetMs} ms budget`)
        process.exit(1)
    }
}
