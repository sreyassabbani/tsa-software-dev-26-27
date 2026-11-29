import { expect, test } from "bun:test"
import { type Adapter, benchMs, createChain } from "./chain"

const request = { system: "s", prompt: "p", schema: {} }
const take = (raw: unknown) => (typeof raw === "string" ? raw : undefined)

function fake(id: string, run: Adapter["run"], extra: Partial<Adapter> = {}) {
    const calls = { count: 0 }
    const adapter: Adapter = {
        id,
        timeoutMs: 1000,
        available: () => true,
        run: (...args) => {
            calls.count++
            return run(...args)
        },
        ...extra
    }
    return { adapter, calls }
}
const ok = async () => "ok"
const broken = async () => {
    throw new Error("Not logged in")
}

test("takes the first adapter that works and skips ones that can't be used", async () => {
    const absent = fake("absent", ok, { available: () => false })
    const first = fake("first", ok)
    const second = fake("second", ok)
    const ask = createChain([absent.adapter, first.adapter, second.adapter], { now: () => 0 })
    expect(await ask(request, take)).toMatchObject({ kind: "answered", adapter: "first" })
    expect([absent.calls.count, second.calls.count]).toEqual([0, 0])
})

test("benches a failed adapter for ten minutes", async () => {
    let time = 0
    const failing = fake("failing", broken)
    const backup = fake("backup", ok)
    const ask = createChain([failing.adapter, backup.adapter], { now: () => time })
    expect(await ask(request, take)).toMatchObject({ adapter: "backup" })
    time = benchMs - 1
    await ask(request, take)
    expect(failing.calls.count).toBe(1)
    time = benchMs
    await ask(request, take)
    expect(failing.calls.count).toBe(2)
    expect(benchMs).toBe(600_000)
})

test("stops waiting on an adapter that ignores its timeout, and says why", async () => {
    const stuck = fake("stuck", () => new Promise(() => {}), { timeoutMs: 5 })
    const ask = createChain([stuck.adapter], { now: () => 0 })
    expect(await ask(request, take)).toEqual({ kind: "none", reason: "timeout" })
    // Benched now, so there is nothing left to try.
    expect(await ask(request, take)).toEqual({ kind: "none", reason: "no-model" })
})

test("moves on from JSON that isn't a reply without benching", async () => {
    const odd = fake("odd", async () => 7)
    const ask = createChain([odd.adapter], { now: () => 0 })
    expect(await ask(request, take)).toEqual({ kind: "none", reason: "error" })
    await ask(request, take)
    expect(odd.calls.count).toBe(2)
})

test("doesn't blame a model when the caller leaves", async () => {
    let aborted = false
    const waiting = fake(
        "waiting",
        (_, signal) =>
            new Promise((_, reject) => {
                signal.addEventListener("abort", () => {
                    aborted = true
                    reject(new Error("killed"))
                })
            })
    )
    const next = fake("next", ok)
    const ask = createChain([waiting.adapter, next.adapter], { now: () => 0 })
    const controller = new AbortController()
    const pending = ask(request, take, controller.signal)
    controller.abort()
    expect(await pending).toEqual({ kind: "none", reason: "timeout" })
    expect([aborted, next.calls.count]).toEqual([true, 0])
    const second = new AbortController()
    const again = ask(request, take, second.signal)
    second.abort()
    await again
    expect(waiting.calls.count).toBe(2)
})
