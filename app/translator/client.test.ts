import { expect, test } from "bun:test"
import { createTranslate } from "./client"
import demoCache from "./demo-cache.json"

const forward = {
    kind: "readings",
    readings: [{ steps: [{ kind: "move", amount: { kind: "fixed", by: 1 } }] }]
}
const answering = (body: unknown, status = 200) =>
    createTranslate({ fetch: async () => Response.json(body, { status }) })

test("checks the server's readings again", async () => {
    const result = await answering(forward)("secret-messages", "next letter, please")
    expect(result).toEqual(forward as never)
    const bad = { kind: "readings", readings: [{ steps: [{ kind: "explode" }] }] }
    expect(await answering(bad)("secret-messages", "something odd")).toEqual({
        kind: "unsupported"
    })
})

test("ignores anything a reply carries beyond the contract", async () => {
    const result = await answering({ kind: "named-method", note: "model text" })(
        "secret-messages",
        "use that famous one"
    )
    expect(result).toEqual({ kind: "named-method" })
})

test("answers rehearsed sentences without the network", async () => {
    const offline = createTranslate({
        fetch: async () => {
            throw new TypeError("offline")
        }
    })
    for (const sentence of Object.keys(demoCache["secret-messages"])) {
        const result = await offline("secret-messages", `  ${sentence.toUpperCase()} `)
        expect(result.kind).not.toBe("unavailable")
    }
})

test("reads the dinner sentence's second-choice tie-break offline", async () => {
    const offline = createTranslate({
        fetch: async () => {
            throw new TypeError("offline")
        }
    })
    expect(
        await offline(
            "fair-elections",
            "the most number of first-place picks\nif places tie, then count number of second-place picks of the same food"
        )
    ).toEqual({
        kind: "readings",
        readings: [{ count: { kind: "points", points: [1] }, tieBreak: "next-choices" }]
    } as never)
})

test("maps every failure to a reason instead of throwing", async () => {
    const failing = (error: Error) =>
        createTranslate({
            fetch: async () => {
                throw error
            }
        })
    expect(await failing(new TypeError("no route"))("secret-messages", "shuffle it")).toEqual({
        kind: "unavailable",
        reason: "offline"
    })
    expect(await answering({}, 500)("secret-messages", "shuffle it")).toEqual({
        kind: "unavailable",
        reason: "error"
    })
    expect(
        await answering({ kind: "unavailable", reason: "no-model" })("secret-messages", "x")
    ).toEqual({ kind: "unavailable", reason: "no-model" })
    const html = createTranslate({
        fetch: async () =>
            new Response("<html>", { headers: { "content-type": "text/html; charset=utf-8" } })
    })
    expect(await html("secret-messages", "x")).toEqual({ kind: "unavailable", reason: "no-model" })
})

const hanging = (_: string, init: RequestInit) =>
    new Promise<Response>((_, reject) => {
        init.signal?.addEventListener("abort", () => reject(new Error("aborted")))
    })

test("gives up on its own timeout or the screen's signal", async () => {
    const slow = createTranslate({ fetch: hanging, timeoutMs: 5 })
    const timedOut = { kind: "unavailable", reason: "timeout" } as const
    expect(await slow("secret-messages", "wait")).toEqual(timedOut)

    const patient = createTranslate({ fetch: hanging })
    const controller = new AbortController()
    const pending = patient("secret-messages", "wait", controller.signal)
    controller.abort()
    expect(await pending).toEqual(timedOut)
    expect(await patient("secret-messages", "wait", AbortSignal.abort())).toEqual(timedOut)
})

test("never sends an empty or too long sentence", async () => {
    let calls = 0
    const counting = createTranslate({
        fetch: async () => {
            calls++
            return Response.json(forward)
        }
    })
    expect(await counting("secret-messages", "a".repeat(401))).toEqual({ kind: "unsupported" })
    expect(await counting("secret-messages", "   ")).toEqual({ kind: "unsupported" })
    expect(calls).toBe(0)
    await counting("secret-messages", "a".repeat(400))
    expect(calls).toBe(1)
})
