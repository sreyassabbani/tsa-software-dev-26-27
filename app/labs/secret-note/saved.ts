/**
 * The trail kept on this device. Storage is untrusted: every card is read back
 * field by field, every rule goes through the engine's constructor again, and a
 * trail with any card that doesn't fit the one before it is dropped whole.
 */
import { readHint } from "@/app/translator/hint"
import { type DetailKey, detailKeys } from "@/labs/secret-messages/details"
import type { Rule } from "@/labs/secret-messages/rule"
import { createRule } from "@/labs/secret-messages/rule-create"
import { type Era, years } from "./script"
import {
    canFollow,
    type HandOpening,
    type NoteCard,
    type NoteTrail,
    type Unreadable
} from "./trail"
import {
    type Answer,
    blankWriting,
    maxPairs,
    message,
    sentenceLimit,
    type Writing
} from "./writing"

export const savedKey = "reframe:secret-note:v1"

type Data = Record<string, unknown>
const isData = (value: unknown): value is Data =>
    typeof value === "object" && value !== null && !Array.isArray(value)
const text = (value: unknown, limit = sentenceLimit) =>
    typeof value === "string" ? value.slice(0, limit) : ""
const count = (value: unknown, fallback: number, max: number) =>
    Number.isSafeInteger(value) && (value as number) >= 1
        ? Math.min(value as number, max)
        : fallback
const isDetail = (value: unknown): value is DetailKey => detailKeys.includes(value as DetailKey)

function readWriting(value: unknown): Writing {
    if (!isData(value)) return blankWriting
    const answers = Array.isArray(value.answers)
        ? value.answers.flatMap((one): Answer[] =>
              isData(one) && isDetail(one.detail)
                  ? [{ detail: one.detail, text: text(one.text) }]
                  : []
          )
        : []
    const pairs = Array.isArray(value.pairs)
        ? value.pairs.slice(0, maxPairs).map((one) => ({
              given: text(isData(one) ? one.given : "", 80),
              becomes: text(isData(one) ? one.becomes : "", 80)
          }))
        : []
    return {
        way: value.way === "hand" ? "hand" : "words",
        sentence: text(value.sentence),
        answers,
        words: count(value.words, blankWriting.words, 40),
        example: text(value.example),
        pairs
    }
}

function readRule(value: unknown): Rule {
    const made = createRule(value, { letters: message.letters.length })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}

const reasons = ["named-method", "unsupported", "offline", "unavailable"] as const
function readReason(value: unknown): Unreadable {
    if (isData(value) && value.kind === "not-a-cipher") {
        const what = value.what === "hiding" || value.what === "code-words" ? value.what : "other"
        return { kind: "not-a-cipher", what }
    }
    const kind = reasons.find((reason) => isData(value) && value.kind === reason)
    return { kind: kind ?? "unavailable" }
}

const openings: readonly HandOpening[] = ["first", "another", "next", "more", "mismatch"]
const year = (value: unknown) => {
    if (typeof value !== "number" || !Object.hasOwn(years, value)) throw new Error("Unknown year.")
    return value as Era
}

function readCard(value: unknown): NoteCard {
    if (!isData(value)) throw new Error("A card must be an object.")
    const writing = readWriting(value.writing)
    switch (value.kind) {
        case "note":
        case "reading":
        case "same":
        case "change":
            return { kind: value.kind, writing }
        case "words":
            return { kind: "words", writing, opening: value.opening === "edit" ? "edit" : "switch" }
        case "hand": {
            const opening = openings.find((one) => one === value.opening) ?? "first"
            return { kind: "hand", writing, opening }
        }
        case "detail":
            if (!isDetail(value.detail)) throw new Error("Unknown question.")
            return { kind: "detail", writing, detail: value.detail, answer: text(value.answer) }
        case "compare":
            if (!Array.isArray(value.rules)) throw new Error("No ways to compare.")
            return { kind: "compare", writing, rules: value.rules.slice(0, 6).map(readRule) }
        case "unreadable": {
            const help = value.help
            return {
                kind: "unreadable",
                writing,
                reason: readReason(value.reason),
                ...(isData(help) && {
                    help:
                        help.kind === "pending"
                            ? { kind: "pending" }
                            : readHint("secret-messages", help, writing.sentence.trim())
                })
            }
        }
        case "unseen": {
            const unseen = Array.isArray(value.unseen)
                ? value.unseen.filter((one): one is string => /^[A-Z]$/.test(String(one)))
                : []
            return { kind: "unseen", writing, rule: readRule(value.rule), unseen }
        }
        case "steps":
        case "maya":
        case "history":
            return { kind: value.kind, writing, rule: readRule(value.rule) }
        case "attack": {
            const era = year(value.era)
            const from = value.from === undefined ? undefined : year(value.from)
            if (from !== undefined && from > era) throw new Error("Years must be in order.")
            return {
                kind: "attack",
                rule: readRule(value.rule),
                era,
                ...(from !== undefined && { from })
            }
        }
        case "retry":
            return { kind: "retry", rule: readRule(value.rule), era: year(value.era) }
        case "elsewhere":
        case "finished":
            return { kind: value.kind, rule: readRule(value.rule) }
        default:
            throw new Error("Unknown card.")
    }
}

/** The saved trail, or nothing when it is missing, damaged or out of order. */
export function readTrail(value: unknown): NoteTrail | undefined {
    if (!isData(value) || !Array.isArray(value.trail) || value.trail.length === 0) return
    try {
        const cards = value.trail.slice(0, 200).map(readCard)
        const final = cards.at(-1)
        const original = value.trail[cards.length - 1]
        if (final?.kind === "elsewhere" && isData(original) && original.read === true) {
            cards.push({ kind: "finished", rule: final.rule })
        }
        const [first, ...rest] = cards
        if (first?.kind !== "note") return
        const ordered = rest.every((card, at) => canFollow(cards[at] as NoteCard, card))
        return ordered ? [first, ...rest] : undefined
    } catch {
        return
    }
}

export function loadRun(): { trail: NoteTrail; runId?: string } | undefined {
    try {
        const raw = window.localStorage.getItem(savedKey)
        const saved: unknown = raw ? JSON.parse(raw) : undefined
        const trail = readTrail(saved)
        return trail
            ? {
                  trail,
                  runId: isData(saved) && typeof saved.runId === "string" ? saved.runId : undefined
              }
            : undefined
    } catch {
        return
    }
}

export function saveTrail(trail: NoteTrail, runId: string): void {
    try {
        window.localStorage.setItem(savedKey, JSON.stringify({ trail, runId }))
    } catch {
        // Private mode or a full disk: the trail still works for this visit.
    }
}
