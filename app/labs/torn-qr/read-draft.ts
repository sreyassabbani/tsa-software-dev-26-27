/**
 * Reads a saved draft back from untrusted storage. Every rule goes through the
 * engine's constructor again. Anything unreadable, including drafts saved by the
 * earlier block screen, drops the whole draft.
 */
import type { NotACipher } from "@/engine/translation"
import { type QrDetailKey, qrDetailKeys } from "@/labs/torn-qr/details"
import { exampleMessages } from "@/labs/torn-qr/infer"
import { createQrRule } from "@/labs/torn-qr/rule-create"
import type { Answer, InventDraft, Notice, Shown, Via } from "./invent-state"
import { isEra, type SavedStage, type TornQrDraft } from "./saved-draft"

class Unreadable extends Error {}

function check(condition: boolean): asserts condition {
    if (!condition) throw new Unreadable()
}

function record(value: unknown): Record<string, unknown> {
    check(typeof value === "object" && value !== null && !Array.isArray(value))
    return value as Record<string, unknown>
}

function text(value: unknown, max = 600): string {
    check(typeof value === "string" && value.length <= max)
    return value as string
}

function list(value: unknown, max: number): readonly unknown[] {
    check(Array.isArray(value) && value.length <= max)
    return value as readonly unknown[]
}

function oneOf<T>(value: unknown, options: readonly T[]): T {
    check(options.includes(value as T))
    return value as T
}

function rule(value: unknown) {
    const made = createQrRule(value)
    check(made.kind === "valid")
    return (made as Extract<typeof made, { kind: "valid" }>).rule
}

const detail = (value: unknown): QrDetailKey => oneOf(value, qrDetailKeys)

function notice(value: unknown): Notice {
    const data = record(value)
    const kinds = ["needs-detail", "named-method", "not-a-cipher", "unsupported"] as const
    const kind = oneOf(data.kind, [...kinds, "unavailable", "example"] as const)
    if (kind === "needs-detail") return { kind, detail: detail(data.detail) }
    if (kind === "example") return { kind, reason: text(data.reason) }
    if (kind === "not-a-cipher") {
        const what: readonly NotACipher[] = ["hiding", "code-words", "other"]
        return { kind, what: oneOf(data.what, what) }
    }
    return { kind }
}

function via(value: unknown): Via {
    const data = record(value)
    const kind = oneOf(data.kind, ["words", "hand", "edited"] as const)
    return kind === "words" ? { kind, said: text(data.said) } : { kind }
}

function shown(value: unknown): Shown {
    const data = record(value)
    const kind = oneOf(data.kind, ["asking", "choosing", "chosen"] as const)
    if (kind === "asking") {
        return data.notice === undefined ? { kind } : { kind, notice: notice(data.notice) }
    }
    if (kind === "chosen") return { kind, via: via(data.via), rule: rule(data.rule) }
    const rules = list(data.rules, 16).map(rule)
    check(rules.length > 1)
    return { kind, via: via(data.via), rules }
}

function invent(value: unknown): InventDraft {
    const data = record(value)
    const examples = list(data.examples, exampleMessages.length).map((entry) => {
        const { message, sent } = record(entry)
        check(/^[01]{1,24}$/.test(text(sent)))
        return { message: oneOf(message, exampleMessages), sent: text(sent) }
    })
    check(new Set(examples.map(({ message }) => message)).size === examples.length)
    const answers: readonly Answer[] = list(data.answers, qrDetailKeys.length).map((entry) => {
        const answer = record(entry)
        return { detail: detail(answer.detail), text: text(answer.text) }
    })
    return {
        way: oneOf(data.way, ["words", "hand"] as const),
        sentence: text(data.sentence),
        answers,
        examples,
        entry: text(data.entry),
        shown: shown(data.shown)
    }
}

export function readTornQrDraft(value: unknown): TornQrDraft | undefined {
    try {
        const data = record(value)
        const stages: readonly SavedStage[] = [
            "opening",
            "inventing",
            "attacking",
            "judged",
            "revealing",
            "applying"
        ]
        const { era, attempts, revealPlayed } = data
        check(isEra(era) && Number.isSafeInteger(attempts) && (attempts as number) >= 0)
        check(revealPlayed === undefined || typeof revealPlayed === "boolean")
        return {
            stage: oneOf(data.stage, stages),
            era: era as number,
            attempts: attempts as number,
            invent: invent(data.invent),
            sent: data.sent === undefined ? undefined : rule(data.sent),
            revealPlayed: revealPlayed as boolean | undefined
        }
    } catch (error) {
        if (error instanceof Unreadable) return
        throw error
    }
}
