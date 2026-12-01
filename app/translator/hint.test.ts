import { expect, test } from "bun:test"
import { type Adapter, createChain } from "./chain"
import { createHandler } from "./handler"
import { hintSpans, noHint, readHint } from "./hint"
import { createHintService } from "./hint-service"

const lab = "fair-elections"
const sentence = "Count the first picks if it's really close."
const understood = ["Count the first picks"]
const unclear = ["really close"]
const good = { hint: 'What do you mean by "really close"?', understood, unclear }

test("checks exact, sorted spans against the sentence as written", () => {
    const result = readHint(lab, good, sentence)
    expect(result).toEqual({ kind: "hint", ...good })
    expect(hintSpans(result, sentence).map(({ start, end }) => sentence.slice(start, end))).toEqual(
        [...understood, ...unclear]
    )
})

test("a rejected span leaves just the verified words for the fallback", () => {
    expect(readHint(lab, { ...good, understood: ["count the first picks"] }, sentence)).toEqual({
        kind: "fallback",
        understood: [],
        unclear
    })
    expect(readHint(lab, good, `${sentence} ${sentence}`)).toEqual(noHint)
    expect(readHint(lab, { ...good, understood: ["really close."] }, sentence)).toEqual({
        kind: "fallback",
        understood: [],
        unclear
    })
})

test("blocks inventor names and new moves even when they are phrased as questions", () => {
    for (const hint of [
        "Could Jean-Charles de Borda help here?",
        "How might Árrow approach this?",
        "What would you do if you give 2 points to second place?",
        "What if the runner-up on each list got a couple of points?",
        "Would comparing each pair of places help?",
        'What do you mean by "give 2 points to second place"?',
        "What would tell you which places to cross out?",
        "What should happen if two places end up tied? Give two marks to the runner-up."
    ]) {
        expect(readHint(lab, { ...good, hint }, sentence)).toEqual({
            kind: "fallback",
            understood,
            unclear
        })
    }
    for (const [otherLab, name] of [
        ["fair-elections", "Condorcet"],
        ["secret-messages", "Vigenère"],
        ["torn-qr", "Hamming"]
    ] as const) {
        expect(
            readHint(
                otherLab,
                { ...noHint, kind: "hint", hint: `What do you mean by "${name}"?` },
                name
            )
        ).toEqual(noHint)
    }
})

test("a forced giveaway at the HTTP boundary returns fallback spans in one model call", async () => {
    const seen: string[] = []
    const leak: Adapter = {
        id: "forced-leak",
        timeoutMs: 100,
        available: () => true,
        run: async ({ prompt }) => {
            seen.push(prompt)
            return { ...good, hint: "Give 2 points to second place." }
        }
    }
    const ask = createChain([leak, { ...leak, id: "second" }], { now: () => 0 })
    const handle = createHandler({
        hint: createHintService(ask),
        translate: async () => ({ kind: "unsupported" }),
        allow: () => true
    })
    const request = new Request("http://local/api/translate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ intent: "hint", lab, text: sentence })
    })
    const reply = await handle(request, "device")
    expect(reply.status).toBe(200)
    expect(await reply.json()).toEqual({ kind: "fallback", understood, unclear })
    expect(seen).toHaveLength(1)
    expect(seen[0]).toContain(JSON.stringify(sentence))
})

test("a failed model request falls back without asking another adapter", async () => {
    let calls = 0
    const broken: Adapter = {
        id: "broken",
        available: () => true,
        timeoutMs: 100,
        run: async () => {
            calls++
            throw new Error("offline")
        }
    }
    const hint = createHintService(
        createChain([broken, { ...broken, id: "second" }], { now: () => 0 })
    )
    expect(await hint(lab, sentence)).toEqual(noHint)
    expect(calls).toBe(1)
})
