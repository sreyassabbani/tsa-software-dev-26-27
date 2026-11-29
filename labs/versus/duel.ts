/**
 * Pure engine for Judge vs. Judge duels. One player's rule is attacked by the
 * Secret Messages arsenal and by the other player, on one phone (pass-and-play)
 * or across two devices using an offline share code.
 */
import { countOccurrences, rankCounts } from "../../engine/counting"
import { recognize } from "../../engine/recognition"
import {
    arsenal,
    createInventionFromRule,
    createRule,
    families,
    telegram
} from "../secret-messages"
import type { Rule } from "../secret-messages/rule"

const ERAS = [1586, 1863, 1883, 1925] as const

export type DuelChallenge = {
    readonly makerName: string
    readonly ciphertext: string
    /** What was sent, one entry for each letter, number or mark. */
    readonly symbols: readonly string[]
    readonly familyName: string
    readonly eraBroken: number | null
    readonly brokenBy: string | null
    /** Every symbol that was sent, most common first. */
    readonly counts: readonly { readonly label: string; readonly count: number }[]
}

export type CreateChallengeResult =
    | { readonly kind: "valid"; readonly challenge: DuelChallenge }
    | { readonly kind: "invalid"; readonly reason: string }

export function createDuelChallenge(makerName: string, rule: Rule): CreateChallengeResult {
    const made = createInventionFromRule(telegram, rule, { seed: 0 })
    if (made.kind !== "valid") return { kind: "invalid", reason: made.reason }

    const found = recognize(made.invention, families)
    let eraBroken: number | null = null
    let brokenBy: string | null = null
    for (const era of ERAS) {
        const res = arsenal.attack(made.invention, era)
        if (res.kind === "broken") {
            eraBroken = era
            brokenBy = `${res.technique.name} (${res.technique.by}, ${res.technique.when ?? res.technique.year})`
            break
        }
    }

    const { ciphertext } = made.invention
    const symbols = ciphertext.includes(" ") ? ciphertext.split(" ") : [...ciphertext]

    return {
        kind: "valid",
        challenge: {
            makerName: makerName.trim() || "Player 1",
            ciphertext,
            symbols,
            familyName: found.kind === "recognized" ? found.family.name : "Their own way",
            eraBroken,
            brokenBy,
            counts: rankCounts(countOccurrences(symbols)).map(({ item, count }) => ({
                label: item,
                count
            }))
        }
    }
}

/** The opponent's guesses: what each symbol stands for. */
export type Guesses = Readonly<Record<string, string>>

export type GuessResult = {
    readonly exact: boolean
    readonly matchPercent: number
    /** The message as guessed, with a dot wherever there is no guess. */
    readonly plaintext: string
}

/** Tests a challenger's letter-by-letter guesses against the sent message. */
export function evaluateGuess({ symbols }: DuelChallenge, guesses: Guesses): GuessResult {
    const guessed = symbols.map((symbol) => guesses[symbol] || "·")
    const { letters } = telegram
    let matches = 0
    for (let i = 0; i < letters.length; i++) {
        if (guessed[i] === letters[i]) matches++
    }
    return {
        exact: guessed.length === letters.length && matches === letters.length,
        matchPercent: Math.round((matches / letters.length) * 100),
        plaintext: guessed.join("")
    }
}

type SharePayload = { readonly m: string; readonly r: unknown }

/** Encodes a challenge as an offline ASCII share code for two-device play. */
export function encodeShareCode(makerName: string, rule: Rule): string {
    const json = JSON.stringify({
        m: makerName.trim() || "Player 1",
        r: rule
    } satisfies SharePayload)
    // A rule may write marks beyond Latin-1, which btoa alone can't take.
    const bytes = String.fromCharCode(...new TextEncoder().encode(json))
    return btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function decodeShareCode(code: string): CreateChallengeResult {
    const invalid = { kind: "invalid", reason: "That doesn’t look like a challenge code." } as const
    try {
        const padded = code.trim().replace(/-/g, "+").replace(/_/g, "/")
        const padLen = (4 - (padded.length % 4)) % 4
        const bytes = Uint8Array.from(atob(padded + "=".repeat(padLen)), (c) => c.charCodeAt(0))
        const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<SharePayload>
        if (typeof parsed.m !== "string") return invalid
        const made = createRule(parsed.r, { letters: telegram.letters.length })
        return made.kind === "valid" ? createDuelChallenge(parsed.m, made.rule) : invalid
    } catch {
        return invalid
    }
}
