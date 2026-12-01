/** Tries each model in turn. One that fails sits out for a while, so nobody waits on it again. */

export type ModelRequest = {
    readonly system: string
    readonly prompt: string
    readonly schema: Readonly<Record<string, unknown>>
}

export type Adapter = {
    readonly id: string
    readonly timeoutMs: number
    /** False when it can't be used here at all, such as a missing key. */
    readonly available: () => boolean
    /** Resolves to the model's parsed JSON. Throws on any failure. */
    readonly run: (request: ModelRequest, signal: AbortSignal) => Promise<unknown>
    /** Stops anything the adapter keeps running between requests. */
    readonly close?: () => void
}

export type ChainAnswer<Value> =
    | {
          readonly kind: "answered"
          readonly adapter: string
          readonly raw: unknown
          readonly value: Value
      }
    | { readonly kind: "none"; readonly reason: "no-model" | "timeout" | "error" }

export const benchMs = 10 * 60_000

class TimedOut extends Error {}

/** Runs one adapter, giving up on time even if it ignores its signal. */
export async function runWithin(
    adapter: Adapter,
    request: ModelRequest,
    outer?: AbortSignal
): Promise<unknown> {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let stop = () => {}
    const stopped = new Promise<never>((_, reject) => {
        const end = (error: Error) => {
            controller.abort(error)
            reject(error)
        }
        timer = setTimeout(() => end(new TimedOut(`${adapter.id} timed out`)), adapter.timeoutMs)
        stop = () => end(new Error("The request was abandoned"))
        outer?.addEventListener("abort", stop, { once: true })
        if (outer?.aborted) stop()
    })
    try {
        return await Promise.race([stopped, adapter.run(request, controller.signal)])
    } finally {
        clearTimeout(timer)
        outer?.removeEventListener("abort", stop)
    }
}

export type ChainOptions = {
    readonly now: () => number
    readonly benchMs?: number
    readonly onFailure?: (adapter: string, error: unknown) => void
}

export function createChain(adapters: readonly Adapter[], options: ChainOptions) {
    const benchedUntil = new Map<string, number>()
    return async function ask<Value>(
        request: ModelRequest,
        /** Returns nothing when the JSON isn't a usable reply. */
        accept: (raw: unknown) => Value | undefined,
        signal?: AbortSignal,
        maxAttempts = Infinity
    ): Promise<ChainAnswer<Value>> {
        let reason: "no-model" | "timeout" | "error" = "no-model"
        let attempts = 0
        for (const adapter of adapters) {
            if (attempts >= maxAttempts) break
            if (signal?.aborted) return { kind: "none", reason: "timeout" }
            if ((benchedUntil.get(adapter.id) ?? 0) > options.now()) continue
            if (!adapter.available()) continue
            attempts++
            try {
                const raw = await runWithin(adapter, request, signal)
                const value = accept(raw)
                if (value !== undefined) {
                    return { kind: "answered", adapter: adapter.id, raw, value }
                }
                // Well-formed but useless for this sentence: not a sign the model is down,
                // and one odd sentence must not take it away from everyone else.
                reason = "error"
                options.onFailure?.(adapter.id, new Error("The JSON was not a reply"))
            } catch (error) {
                // A caller who left says nothing about the model.
                if (signal?.aborted) return { kind: "none", reason: "timeout" }
                reason = error instanceof TimedOut ? "timeout" : "error"
                benchedUntil.set(adapter.id, options.now() + (options.benchMs ?? benchMs))
                options.onFailure?.(adapter.id, error)
            }
        }
        return { kind: "none", reason }
    }
}

export type Ask = ReturnType<typeof createChain>
