import type { BlockSpec, Measurement } from "../../engine/lab"
import type { Family } from "../../engine/recognition"
import {
    alKindi,
    bellaso,
    caesar,
    oneTimePad,
    openingEra,
    rossignol,
    scytale,
    trithemius,
    vigenere
} from "./history"
import type { Invention } from "./invention"

export { arsenal, type Evidence } from "./arsenal"
export type { Behavior } from "./behavior"
export type { CipherStep } from "./cipher"
export { alphabet } from "./cipher"
export { describeRule } from "./describe"
export { type DetailKey, detailKeys, detailQuestions } from "./details"
export { type FriendCheck, friendCheck, friendEvidence } from "./friend"
export type { HomophonicSpread } from "./homophonic"
export { homophonicSymbolCount } from "./homophonic"
export { type Inference, inferFromExample } from "./infer"
export type { CapturedEvidence } from "./instructions"
export {
    createInvention,
    createInventionFromRule,
    decrypt,
    encrypt,
    type Invention,
    type InventionOptions,
    type InventionResult
} from "./invention"
export { createMessage, type Message, type MessageResult, minimumLetters } from "./message"
export { mergeReadings, type Reading } from "./readings"
export { type Amount, type Replacement, type Rule, type RuleStep, ruleLimits } from "./rule"
export { ruleFromSteps } from "./rule-convert"
export { createRule, type RuleContext, type RuleResult } from "./rule-create"
export { decryptRule, encryptRule } from "./rule-run"
export { ruleJsonSchema } from "./rule-schema"
export { type Shape, shapeOf } from "./shape"
export { telegram, telegramSource } from "./telegram"

export const firstEra = openingEra.year

export const blocks = [
    { id: "shift", name: "Shift letters", summary: "Move every letter by the same amount." },
    { id: "substitution", name: "Swap letters", summary: "Give each letter its own replacement." },
    {
        id: "repeating-key",
        name: "Repeat a word as the key",
        summary:
            "Pick a word. Each of its letters sets how far to shift one message letter, and the word repeats."
    },
    {
        id: "autokey",
        name: "Use the message as the rest of the key",
        summary: "Start with a keyword, then use the message itself as the rest of the key."
    },
    {
        id: "transposition",
        name: "Rearrange the letters",
        summary: "Write the letters in rows and read them down the columns."
    },
    {
        id: "decoys",
        name: "Add dummy letters",
        summary: "Slip extra dummy letters in at a regular spacing."
    },
    {
        id: "homophonic",
        name: "Give common letters several symbols",
        summary: "Give common letters like E several symbols, so no one symbol shows up too often."
    },
    {
        id: "one-time-pad",
        name: "Use a one-time key",
        summary: "Shift every letter by its own random amount, from a key you never reuse."
    }
] as const satisfies readonly (BlockSpec & { id: import("./cipher").CipherStep["kind"] })[]

type HistoricalFamily = Family<Invention> & {
    readonly source: string
    readonly when?: string
    readonly research?: string
}

export const families = [
    {
        ...oneTimePad,
        id: "one-time-pad",
        name: "One-time pad",
        // A ciphertext probe cannot establish randomness or rule out reuse across messages.
        matches: ({ behavior, pad }) => behavior.kind === "aperiodic" && pad.kind === "fresh"
    },
    {
        ...rossignol,
        id: "homophonic",
        name: "Homophonic substitution",
        matches: ({ behavior }) => behavior.kind === "homophonic"
    },
    {
        ...vigenere,
        id: "autokey",
        name: "Plaintext autokey",
        matches: ({ behavior }) =>
            behavior.kind === "aperiodic" && behavior.primerLength !== undefined
    },
    {
        ...trithemius,
        id: "trithemius",
        name: "Trithemius’s climbing shift",
        matches: ({ behavior }) =>
            behavior.kind === "periodic" && behavior.period === 26 && behavior.climb === 1
    },
    {
        ...bellaso,
        id: "bellaso",
        name: "Bellaso’s repeating-key idea",
        matches: ({ behavior }) => behavior.kind === "periodic" && behavior.shiftsOnly
    },
    {
        ...scytale,
        id: "transposition",
        name: "Columnar transposition",
        matches: ({ behavior }) =>
            behavior.kind === "transposition" && behavior.columns !== undefined
    },
    {
        ...caesar,
        id: "caesar",
        name: "Caesar shift",
        matches: ({ behavior }) =>
            behavior.kind === "single-alphabet" && behavior.shift !== undefined
    },
    {
        ...alKindi,
        id: "substitution",
        name: "Single-alphabet substitution",
        matches: ({ behavior }) =>
            behavior.kind === "single-alphabet" || behavior.kind === "symbol-alphabet"
    }
] as const satisfies readonly HistoricalFamily[]

export function measure({ behavior, message, pad }: Invention): readonly Measurement[] {
    const measurements: Measurement[] = [
        {
            id: "message-length",
            label: "Message",
            value: message.letters.length,
            unit: "letters",
            better: "lower"
        }
    ]
    if (pad.kind === "fresh") {
        measurements.push({
            id: "key-length",
            label: "Random key",
            value: pad.letters,
            unit: "letters",
            better: "lower"
        })
    } else if (behavior.kind === "homophonic") {
        measurements.push({
            id: "symbols",
            label: "Symbols used",
            value: behavior.symbolCount,
            unit: "symbols",
            better: "higher"
        })
    } else if (behavior.kind === "decoys") {
        measurements.push({
            id: "decoys",
            label: "Decoy letters",
            value: behavior.decoyCount,
            unit: "letters",
            better: "lower"
        })
    } else if (behavior.kind === "periodic") {
        measurements.push({
            id: "period",
            label: behavior.climb === undefined ? "Keyword repeats every" : "Shifts repeat every",
            value: behavior.period,
            unit: "letters",
            better: "higher"
        })
    } else if (behavior.kind === "aperiodic" && behavior.primerLength !== undefined) {
        measurements.push({
            id: "key-length",
            label: "Starting key",
            value: behavior.primerLength,
            unit: "letters",
            better: "lower"
        })
    } else if (
        behavior.kind === "single-alphabet" ||
        behavior.kind === "symbol-alphabet" ||
        behavior.kind === "transposition"
    ) {
        measurements.push({
            id: "alphabets",
            label: "Ways to write each letter",
            value: 1,
            unit: "",
            better: "higher"
        })
    }
    return measurements
}
