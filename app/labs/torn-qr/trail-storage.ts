import { maxSentence } from "@/app/translator/request"
import {
    ALL_WORDS,
    createQrRule,
    friendCheck,
    qrDetailKeys,
    qrLimits,
    type Word4
} from "@/labs/torn-qr"
import type { Smudge } from "@/labs/torn-qr/smudge"
import { readEditDraft } from "./draft"
import {
    type Authored,
    type Card,
    firstCard,
    makeInvention,
    type Stuck,
    type TrailCards
} from "./trail"

export type QrSession = { id: string; cards: TrailCards }
export const storageKey = "reframe:torn-qr:trail"

const object = (data: unknown): Record<string, unknown> => {
    if (data === null || typeof data !== "object" || Array.isArray(data)) throw new Error("object")
    return data as Record<string, unknown>
}
const text = (data: unknown, limit = maxSentence) => {
    if (typeof data !== "string" || data.length > limit) throw new Error("text")
    return data
}
const array = (data: unknown): unknown[] => {
    if (!Array.isArray(data)) throw new Error("list")
    return data
}

function rule(data: unknown) {
    const made = createQrRule(data)
    if (made.kind !== "valid") throw new Error("squares")
    return made.rule
}

function spots(data: unknown): number[] {
    const result = array(data).map((index) => {
        if (
            typeof index !== "number" ||
            !Number.isInteger(index) ||
            index < 0 ||
            index >= qrLimits.bits
        )
            throw new Error("spot")
        return index
    })
    if (new Set(result).size !== result.length) throw new Error("duplicate spot")
    return result
}

function example(data: unknown): Smudge {
    const { message, spots: rawSpots } = object(data)
    const word = array(message)
    const candidate: Word4 | undefined = ALL_WORDS.find(
        (match) => word.length === match.length && match.every((bit, i) => bit === word[i])
    )
    if (!candidate) throw new Error("message")
    return { message: candidate, spots: spots(rawSpots) }
}

function author(data: unknown): Authored {
    const value = object(data)
    const made = rule(value.rule)
    if (friendCheck(made).kind !== "readable") throw new Error("can't read")
    if (value.via !== "hand" && value.via !== "words") throw new Error("author")
    return { rule: made, sentence: text(value.sentence), via: value.via }
}

function stuck(data: unknown): Stuck {
    const { kind, reason, detail, first, second, sent, what } = object(data)
    if (kind === "collision")
        return {
            kind,
            first: text(first, 4),
            second: text(second, 4),
            sent: text(sent, qrLimits.bits)
        }
    if (
        kind === "unavailable" &&
        (reason === "offline" ||
            reason === "no-model" ||
            reason === "error" ||
            reason === "timeout")
    )
        return { kind, reason }
    if (kind === "needs-detail") {
        const match = qrDetailKeys.find((key) => key === detail)
        if (match) return { kind, detail: match }
    }
    if (kind === "unsupported" || kind === "named-method" || kind === "same") return { kind }
    if (kind === "not-a-cipher" && (what === "hiding" || what === "code-words" || what === "other"))
        return { kind, what }
    throw new Error("reading")
}

function card(data: unknown): Card {
    const value = object(data)
    const kind = value.kind
    const input = () => ({
        sentence: text(value.sentence, 4000),
        rule: value.rule === undefined ? undefined : rule(value.rule)
    })
    if (kind === "opening" || kind === "words") return { kind, ...input() }
    if (kind === "hand") return { kind, ...input(), draft: readEditDraft(value.draft) }
    if (kind === "stuck") return { kind, ...input(), problem: stuck(value.problem) }
    if (kind === "choices") {
        const rules = array(value.rules).map(rule)
        if (rules.length < 2) throw new Error("choices")
        return { kind, ...input(), rules }
    }
    if (kind === "run")
        return {
            kind,
            author: author(value.author),
            spots: spots(value.spots),
            saved: array(value.saved).map(example)
        }
    if (kind === "snag") {
        const result = object(value.result)
        if (result.kind === "held")
            return { kind, author: author(value.author), result: { kind: "held" } }
        if (result.kind === "broken") {
            const smudge = example(result.example)
            const contrast = result.contrast
            return {
                kind,
                author: author(value.author),
                result: {
                    kind: "broken",
                    example: smudge,
                    scope:
                        result.scope === "one-square-broke" || smudge.spots.length === 1
                            ? "one-square-broke"
                            : "one-square-held",
                    contrast:
                        contrast === "different-result" ||
                        contrast === "different-squares" ||
                        contrast === "different-message" ||
                        contrast === "same-smudge"
                            ? contrast
                            : undefined
                }
            }
        }
    }
    if (kind === "finish") {
        const who = author(value.author)
        const [spot] = spots([value.spot])
        if (spot === undefined || spot >= makeInvention(who).codewordLength)
            throw new Error("card position")
        return { kind, author: who, spot }
    }
    if (kind === "rerun" || kind === "search" || kind === "history" || kind === "life")
        return { kind, author: author(value.author) }
    throw new Error("card")
}

export function readQrSession(data: unknown): QrSession | undefined {
    try {
        const value = object(data)
        const [first, ...rest] = array(value.cards).map(card)
        if (first?.kind !== "opening" || rest.some(({ kind }) => kind === "opening")) return
        return { id: text(value.id, 100), cards: [first, ...rest] }
    } catch {
        return undefined
    }
}

export const emptySession: QrSession = { id: "", cards: [firstCard] }
