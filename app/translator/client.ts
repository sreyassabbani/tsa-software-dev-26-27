/**
 * How screens ask for a learner's words to be turned into a lab's grammar.
 *
 * Contract:
 * - Resolves, never rejects, including when `signal` aborts (reported as "timeout").
 * - A "readings" result holds only values the lab's constructor accepted, merged so
 *   that no two behave the same. Screens still merge again against the learner's own
 *   message (`mergeReadings`) before showing them.
 * - "unavailable" means no answer at all: offer the by-hand way in and keep the text.
 * - No text written by a model is part of any result.
 *
 * Rehearsed sentences are answered inside the app. Everything else goes to the
 * machine serving the app, and the reply is checked again here.
 */

import type { LabId, Translation } from "@/engine/translation"
import type { ClapDetailKey, ClapRule } from "@/labs/clap-patterns"
import type { DetailKey as VotingDetailKey, VotingRule } from "@/labs/fair-elections"
import type { DetailKey, Rule } from "@/labs/secret-messages"
import type { QrDetailKey, QrRule } from "@/labs/torn-qr"
import type { TreatmentDetail, TreatmentRule } from "../../labs/treatment-comparison/rule-create"
import { demoReply } from "./demo"
import { labTranslator } from "./labs"
import { readRequest } from "./request"

/** What each lab reads out of a sentence. Labs without a grammar yet are `unknown`. */
export type LabReadings = {
    readonly "clap-patterns": { readonly reading: ClapRule; readonly detail: ClapDetailKey }
    readonly "treatment-comparison": {
        readonly reading: TreatmentRule
        readonly detail: TreatmentDetail
    }
    readonly "secret-messages": { readonly reading: Rule; readonly detail: DetailKey }
    readonly "torn-qr": { readonly reading: QrRule; readonly detail: QrDetailKey }
    readonly "fair-elections": { readonly reading: VotingRule; readonly detail: VotingDetailKey }
}

export type Unavailable = {
    readonly kind: "unavailable"
    readonly reason: "offline" | "timeout" | "no-model" | "error"
}

export type TranslateResult<Lab extends LabId = LabId> =
    | Translation<LabReadings[Lab]["reading"], LabReadings[Lab]["detail"]>
    | Unavailable

const reasons: readonly Unavailable["reason"][] = ["offline", "timeout", "no-model", "error"]
// Long enough for the server to give up on one model and get an answer from the next.
export const clientTimeoutMs = 20_000

const unavailable = (reason: Unavailable["reason"]): Unavailable => ({
    kind: "unavailable",
    reason
})

export function createTranslate(options: {
    readonly fetch: (url: string, init: RequestInit) => Promise<Response>
    readonly timeoutMs?: number
}) {
    return async function translate<Lab extends LabId>(
        lab: Lab,
        text: string,
        signal?: AbortSignal
    ): Promise<TranslateResult<Lab>> {
        const controller = new AbortController()
        const abort = () => controller.abort()
        const timer = setTimeout(abort, options.timeoutMs ?? clientTimeoutMs)
        signal?.addEventListener("abort", abort, { once: true })
        try {
            if (signal?.aborted) return unavailable("timeout")
            const request = readRequest({ lab, text })
            if (request.kind !== "valid") return { kind: "unsupported" }
            const translator = labTranslator(lab)
            if (!translator) return unavailable("no-model")
            const check = (reply: unknown) =>
                translator.validate(reply, request.text) as TranslateResult<Lab> | undefined
            const rehearsed = demoReply(lab, request.text)
            const known = rehearsed === undefined ? undefined : check(rehearsed)
            if (known) return known

            let response: Response
            try {
                response = await options.fetch("/api/translate", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ lab, text: request.text }),
                    signal: controller.signal
                })
            } catch {
                return unavailable(controller.signal.aborted ? "timeout" : "offline")
            }
            // A server of plain files has no translator.
            const type = response.headers.get("content-type")
            if (
                response.status === 404 ||
                response.status === 405 ||
                // Such a server may also answer every address with the app's own page.
                type?.startsWith("text/html")
            ) {
                return unavailable("no-model")
            }
            const body = await response.json()
            if (body?.kind === "unavailable") {
                return unavailable(reasons.includes(body.reason) ? body.reason : "error")
            }
            return (response.ok && check(body)) || unavailable("error")
        } catch {
            return unavailable(controller.signal.aborted ? "timeout" : "error")
        } finally {
            clearTimeout(timer)
            signal?.removeEventListener("abort", abort)
        }
    }
}

export const translate = createTranslate({ fetch: (url, init) => fetch(url, init) })
