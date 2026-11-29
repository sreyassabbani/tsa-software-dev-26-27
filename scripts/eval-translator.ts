// Asks each real model every eval sentence and reports accuracy and speed.
// Needs the network and a login, so it is not part of CI.
//   bun run eval:translator [--adapter api|opencode|claude-cli|codex-cli] [--lab secret-messages]
//   [--repeat 1] [--json results.json]
import { existsSync } from "node:fs"
import { readFile, writeFile } from "node:fs/promises"
import { parseArgs } from "node:util"
import { adaptersFrom } from "../app/translator/adapters"
import { type Adapter, runWithin } from "../app/translator/chain"
import {
    type EvalCase,
    matches,
    percentile,
    readCase,
    type WrittenCase
} from "../app/translator/eval"
import { type LabTranslator, labTranslators } from "../app/translator/labs"
import { systemPrompt, userPrompt } from "../app/translator/prompt"

// After this many failures in a row the model is unavailable, not merely unlucky.
const giveUp = 3

const { values: args } = parseArgs({
    options: {
        adapter: { type: "string" },
        lab: { type: "string" },
        repeat: { type: "string", default: "1" },
        json: { type: "string" }
    }
})

async function evaluate(adapter: Adapter, lab: LabTranslator, cases: readonly EvalCase[]) {
    const results = []
    let failures = 0
    for (const testCase of cases) {
        const started = performance.now()
        let got: unknown
        let passed = false
        let answered = false
        try {
            const raw = await runWithin(adapter, {
                system: systemPrompt(lab.promptNotes),
                prompt: userPrompt(testCase.text),
                schema: lab.replySchema
            })
            answered = true
            const checked = lab.validate(raw, testCase.text)
            passed = checked !== undefined && matches(lab, testCase, checked)
            got = raw
            failures = 0
        } catch (error) {
            got = String(error).slice(0, 400)
            failures++
        }
        const ms = Math.round(performance.now() - started)
        results.push({ ...testCase, passed, answered, ms, got })
        process.stdout.write(passed ? "." : answered ? "x" : "!")
        if (failures === giveUp) break
    }
    console.log()
    return results
}

function report(results: Awaited<ReturnType<typeof evaluate>>) {
    const answered = results.filter((result) => result.answered)
    if (answered.length === 0) {
        console.log(`  unavailable: ${results.at(-1)?.got}`)
        return
    }
    const score = (list: typeof results) =>
        `${list.filter(({ passed }) => passed).length}/${list.length}`
    for (const category of new Set(results.map((result) => result.category))) {
        console.log(`  ${category}: ${score(results.filter((r) => r.category === category))}`)
    }
    console.log(`  total: ${score(results)}, no answer: ${results.length - answered.length}`)
    const times = answered.map(({ ms }) => ms)
    console.log(
        `  latency over ${times.length} answers: p50 ${percentile(times, 0.5)} ms, p95 ${percentile(times, 0.95)} ms`
    )
    for (const { text, passed, got } of results) {
        if (!passed) console.log(`  ✗ ${text}\n      ${JSON.stringify(got).slice(0, 300)}`)
    }
}

const all = []
const adapters = adaptersFrom(process.env)
for (const lab of Object.values(labTranslators) as LabTranslator[]) {
    if (args.lab && lab.id !== args.lab) continue
    const file = new URL(`../labs/${lab.id}/translator-eval.json`, import.meta.url)
    if (!existsSync(file)) {
        console.log(`${lab.id}: no eval file`)
        continue
    }
    const written = JSON.parse(await readFile(file, "utf8")) as { cases: WrittenCase[] }
    const cases = written.cases.map(readCase)
    const repeated = Array.from({ length: Number(args.repeat) }, () => cases).flat()
    for (const adapter of adapters) {
        if (args.adapter && adapter.id !== args.adapter) continue
        console.log(`\n${lab.id} with ${adapter.id}`)
        if (!adapter.available()) {
            console.log("  unavailable: not set up on this machine")
            continue
        }
        const results = await evaluate(adapter, lab, repeated)
        report(results)
        all.push({ lab: lab.id, adapter: adapter.id, results })
    }
}
for (const adapter of adapters) adapter.close?.()
if (args.json) await writeFile(args.json, JSON.stringify(all, null, 2))
