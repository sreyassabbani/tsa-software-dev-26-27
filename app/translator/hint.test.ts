import { expect, test } from "bun:test"
import { type Adapter, createChain } from "./chain"
import { createHandler } from "./handler"
import { hintSpans, noHint, readHint } from "./hint"
import { hintLabs } from "./hint-labs"
import { createHintService } from "./hint-service"

const lab = "fair-elections"
const sentence = "Count the first picks if it's really close."
const understood = ["Count the first picks"]
const unclear = ["really close"]
const good = { hint: 'What do you mean by "really close"?', understood, unclear }

test("secret-note hints clarify the learner's own moves", () => {
    const lab = "secret-messages"
    for (const { sentence, ...example } of hintLabs[lab].notes.examples ?? []) {
        expect(readHint(lab, example, sentence)).toEqual({ kind: "hint", ...example })
    }
    for (const hint of [
        "Could Caesar help?",
        "How far would you move the first letter?",
        "Would you put it in rows?",
        "Where could you insert extra letters?",
        "What if you used a random list?",
        "Could you repeat a secret word?",
        "How would Maya read it backwards?",
        'What did you mean by "hide it"?'
    ]) {
        expect(readHint(lab, { ...noHint, kind: "hint", hint }, "Make it weird")).toEqual(noHint)
    }
})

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

test("any natural question passes when it adds no move and names no method", () => {
    for (const hint of [
        'Ooh, how close is "really close" for seven friends?',
        "If everyone is really far apart, what then?",
        'When you say "Count the first picks", what happens next if it is close?',
        "What would you look at on each friend's list?"
    ]) {
        expect(readHint(lab, { ...good, hint }, sentence)).toEqual({ kind: "hint", ...good, hint })
    }
    expect(
        readHint(lab, { ...good, hint: "What if the second picks broke the tie?" }, sentence).kind
    ).toBe("fallback")
    // The learner brought up second choices, so a question about them is fair.
    expect(
        readHint(
            lab,
            {
                hint: "What should happen if two places tie on second choices too?",
                understood: [],
                unclear: []
            },
            "Most first picks wins, and second choices break a tie."
        ).kind
    ).toBe("hint")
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

test("QR hints ask about the learner’s marks without supplying a move", () => {
    const sentence = "send a spare copy in reverse or something"
    const spans = { understood: ["send a spare copy"], unclear: ["in reverse or something"] }
    expect(
        readHint(
            "torn-qr",
            { ...spans, hint: "Which square comes first in your spare copy?" },
            sentence
        )
    ).toMatchObject({ kind: "hint", ...spans })
    for (const hint of [
        "Could you add a check-bit?",
        "Would parity help?",
        "Would Reed–Solomon help?",
        "Could you add a square for each group?",
        "What if you count the rows?",
        "Could you repeat the whole thing three times?"
    ]) {
        expect(readHint("torn-qr", { ...spans, hint }, sentence)).toMatchObject({
            kind: "fallback",
            ...spans
        })
    }
})

test("clap hints do not name methods or introduce moves", () => {
    for (const { sentence, ...example } of hintLabs["clap-patterns"].notes.examples ?? []) {
        expect(readHint("clap-patterns", example, sentence).kind).toBe("hint")
    }
    for (const hint of [
        "Would Bjorklund help?",
        "Could you pair the groups?",
        "What if you round down?"
    ]) {
        expect(
            readHint("clap-patterns", { ...noHint, kind: "hint", hint }, "Make a sound")
        ).toEqual(noHint)
    }
})

test("treatment hints clarify without introducing moves or names", () => {
    const lab = "treatment-comparison"
    for (const { sentence, ...example } of hintLabs[lab].notes.examples ?? []) {
        expect(readHint(lab, example, sentence)).toEqual({ kind: "hint", ...example })
    }
    for (const hint of [
        "Would you shuffle them?",
        "Could you split by category?",
        "Would Fisher help?",
        "Could you alternate people?"
    ]) {
        expect(readHint(lab, { ...noHint, kind: "hint", hint }, "Make it fair")).toEqual(noHint)
    }
})
