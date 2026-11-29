/**
 * Reads a saved Telegram draft back from untrusted storage. Every rule goes
 * through the engine's constructor again, drafts made with the old block screen
 * are turned into rules, and no verdict is ever made up here.
 */
import { alphabet, type CipherStep } from "@/labs/secret-messages/cipher"
import { detailQuestions } from "@/labs/secret-messages/details"
import {
    alKindi,
    givierge,
    kasiski,
    kerckhoffs,
    openingEra,
    phelippes
} from "@/labs/secret-messages/history"
import { createMessage } from "@/labs/secret-messages/message"
import type { Rule } from "@/labs/secret-messages/rule"
import { ruleFromSteps } from "@/labs/secret-messages/rule-convert"
import { createRule } from "@/labs/secret-messages/rule-create"
import { encryptRule } from "@/labs/secret-messages/rule-run"
import { telegram } from "@/labs/secret-messages/telegram"
import { blankDraft, chosenRule, type InventDraft, type Sent, type Shown, type Via } from "./draft"
import type { SavedStage, TelegramDraft } from "./saved-draft"

const record = (value: unknown): Record<string, unknown> =>
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {}
const text = (value: unknown): string => (typeof value === "string" ? value : "")

function restoreRule(saved: unknown, letters: number): Rule | undefined {
    const made = createRule(saved, { letters })
    return made.kind === "valid" ? made.rule : undefined
}

/** The old workbench saved swapped pairs; the engine's steps take a whole alphabet. */
function oldStep(saved: unknown): CipherStep {
    const step = record(saved)
    if (step.kind !== "substitution") return step as CipherStep
    const mapping = [...alphabet]
    for (const [a, b] of step.pairs as [string, string][]) {
        mapping[alphabet.indexOf(a)] = b
        mapping[alphabet.indexOf(b)] = a
    }
    return { kind: "substitution", mapping: mapping.join("") }
}

/** A draft made from the old blocks, or nothing when it no longer makes a valid rule. */
function ruleFromOldSteps(saved: unknown, letters: number): Rule | undefined {
    if (!Array.isArray(saved) || saved.length === 0) return
    try {
        return restoreRule(ruleFromSteps(saved.map(oldStep)), letters)
    } catch {
        return
    }
}

function restoreVia(saved: unknown): Via {
    const via = record(saved)
    if (via.kind === "words") return { kind: "words", said: text(via.said) }
    return { kind: via.kind === "hand" ? "hand" : "edited" }
}

function restoreAnswers(saved: unknown): InventDraft["answers"] {
    if (!Array.isArray(saved)) return []
    return saved
        .map(record)
        .filter(({ detail }) => Object.hasOwn(detailQuestions, text(detail)))
        .map(({ detail, text: said }) => ({
            detail: detail as InventDraft["answers"][number]["detail"],
            text: text(said)
        }))
}

function restoreShown(saved: unknown, letters: number): Shown {
    const shown = record(saved)
    if (shown.kind === "chosen") {
        const rule = restoreRule(shown.rule, letters)
        const unseen = Array.isArray(shown.unseen) ? shown.unseen.map(text) : []
        if (rule) return { kind: "chosen", via: restoreVia(shown.via), rule, unseen }
    }
    if (shown.kind === "choosing" && Array.isArray(shown.rules)) {
        const rules = shown.rules.flatMap((rule) => restoreRule(rule, letters) ?? [])
        if (rules.length > 1) return { kind: "choosing", via: restoreVia(shown.via), rules }
    }
    // A question or a refusal belonged to a request that is over.
    return { kind: "asking" }
}

/** `saved` is a stored Telegram draft: `{ invent }`, or `{ steps }` from before. */
export function restoreInvent(saved: unknown, letters: number): InventDraft {
    const { invent, steps } = record(saved)
    if (!invent) {
        const rule = ruleFromOldSteps(steps, letters)
        return rule
            ? {
                  ...blankDraft,
                  shown: { kind: "chosen", via: { kind: "edited" }, rule, unseen: [] }
              }
            : blankDraft
    }
    const draft = record(invent)
    const words = draft.words
    return {
        way: draft.way === "hand" ? "hand" : "words",
        sentence: text(draft.sentence),
        answers: restoreAnswers(draft.answers),
        words: Number.isSafeInteger(words) ? (words as number) : blankDraft.words,
        example: text(draft.example),
        shown: restoreShown(draft.shown, letters)
    }
}

export function restoreSent(saved: unknown, letters: number): Sent | undefined {
    const sent = record(saved)
    const rule = restoreRule(sent.rule, letters)
    if (rule) return { rule, messageText: text(sent.messageText), attack: text(sent.attack) }
}

/** The years the adversary can be in. */
const eras: readonly number[] = [openingEra, alKindi, phelippes, kasiski, kerckhoffs, givierge].map(
    ({ year }) => year
)
const stages: readonly SavedStage[] = [
    "opening",
    "inventing",
    "attacking",
    "judged",
    "revealing",
    "applying"
]

/** A stored verdict counts only beside the very rule and message it was reached on. */
function readVerdict(value: unknown, invent: InventDraft, text: string): TelegramDraft["judged"] {
    const verdict = record(value)
    const outcome = record(verdict.outcome).kind
    const found = record(verdict.found).kind
    const rule = chosenRule(invent)
    const parsed = createMessage(text)
    if (!rule || parsed.kind !== "valid" || verdict.kind !== "judged") return
    if (outcome !== "broken" && outcome !== "survived") return
    if (found !== "recognized" && found !== "unknown") return
    if (verdict.ciphertext !== encryptRule(rule, parsed.message)) return
    return value as TelegramDraft["judged"]
}

export function readTelegramDraft(value: unknown): TelegramDraft | undefined {
    const data = record(value)
    const { stage, era, attempts, revealPlayed } = data
    if (!stages.includes(stage as SavedStage) || !eras.includes(era as number)) return
    if (!Number.isSafeInteger(attempts) || (attempts as number) < 0) return
    if (!data.invent && !Array.isArray(data.steps)) return
    const messageText = typeof data.messageText === "string" ? data.messageText : undefined
    const parsed = createMessage(messageText ?? telegram.text)
    // A message still being typed is checked against the telegram's length.
    const letters = (parsed.kind === "valid" ? parsed.message : telegram).letters.length
    const invent = restoreInvent(data, letters)
    const judged = readVerdict(data.judged, invent, messageText ?? telegram.text)
    const needsVerdict = stage === "judged" || stage === "revealing"
    return {
        stage: needsVerdict && !judged ? "inventing" : (stage as SavedStage),
        era: era as number,
        attempts: attempts as number,
        invent,
        last: restoreSent(data.last, letters),
        messageText,
        judged,
        revealPlayed: typeof revealPlayed === "boolean" ? revealPlayed : undefined
    }
}
