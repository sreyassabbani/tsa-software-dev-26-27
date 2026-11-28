/**
 * Pure engine for Judge vs. Judge cipher duels.
 * Reuses the Secret Messages cipher engine and era-locked arsenal so two people
 * can challenge each other on one phone (pass-and-play) or across two devices
 * using a short offline share code.
 */
import { countOccurrences, indexOfCoincidence, rankCounts } from "../../engine/counting"
import { recognize } from "../../engine/recognition"
import { arsenal, type CipherStep, createInvention, families, telegram } from "../secret-messages"
import { runCipher } from "../secret-messages/cipher"

const ERAS = [1586, 1863, 1925] as const

export type DuelChallenge = {
    readonly makerName: string
    readonly ciphertext: string
    readonly familyName: string
    readonly eraBroken: number | null
    readonly brokenBy: string | null
    readonly topCounts: readonly { readonly label: string; readonly count: number }[]
    readonly ic: number
    readonly steps: readonly CipherStep[]
}

export type CreateChallengeResult =
    | { readonly kind: "valid"; readonly challenge: DuelChallenge }
    | { readonly kind: "invalid"; readonly reason: string }

export function createDuelChallenge(
    makerName: string,
    steps: readonly CipherStep[]
): CreateChallengeResult {
    if (steps.length === 0) {
        return { kind: "invalid", reason: "Pick at least one cipher block before locking." }
    }
    const made = createInvention(telegram, steps, { seed: 0 })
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

    const counts = countOccurrences(made.invention.ciphertext)
    const topCounts = rankCounts(counts)
        .slice(0, 8)
        .map(({ item, count }) => ({ label: item, count }))

    return {
        kind: "valid",
        challenge: {
            makerName: makerName.trim() || "Player 1",
            ciphertext: made.invention.ciphertext,
            familyName: found.kind === "recognized" ? found.family.name : "Custom cipher",
            eraBroken,
            brokenBy,
            topCounts,
            ic: Math.round(indexOfCoincidence(counts) * 1000) / 1000,
            steps
        }
    }
}

export type GuessStep =
    | { readonly kind: "shift"; readonly by: number }
    | { readonly kind: "repeating-key"; readonly keyword: string }
    | { readonly kind: "autokey"; readonly keyword: string }

export type GuessResult = {
    readonly exact: boolean
    readonly matchPercent: number
    readonly plaintext: string
}

/** Tests a challenger's manual guess against the locked ciphertext. */
export function evaluateGuess(challenge: DuelChallenge, guess: GuessStep): GuessResult {
    const cleanKeyword =
        guess.kind === "shift" ? "" : guess.keyword.replace(/[^A-Za-z]/g, "").toUpperCase()
    const step: CipherStep =
        guess.kind === "shift"
            ? { kind: "shift", by: ((Math.trunc(guess.by) % 26) + 26) % 26 }
            : { kind: guess.kind, keyword: cleanKeyword || "A" }

    const plaintext = runCipher(challenge.ciphertext, [step], "decrypt")
    let matches = 0
    for (let i = 0; i < telegram.letters.length; i++) {
        if (plaintext[i] === telegram.letters[i]) matches++
    }
    const matchPercent = Math.round((matches / telegram.letters.length) * 100)
    return {
        exact: plaintext === telegram.letters,
        matchPercent,
        plaintext
    }
}

type SharePayload = {
    readonly m: string
    readonly s: readonly CipherStep[]
}

/** Encodes a challenge as an offline ASCII share code for two-device play. */
export function encodeShareCode(makerName: string, steps: readonly CipherStep[]): string {
    const json = JSON.stringify({
        m: makerName.trim() || "Player 1",
        s: steps
    } satisfies SharePayload)
    return btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function decodeShareCode(code: string): CreateChallengeResult {
    try {
        const trimmed = code.trim()
        const padded = trimmed.replace(/-/g, "+").replace(/_/g, "/")
        const padLen = (4 - (padded.length % 4)) % 4
        const parsed = JSON.parse(atob(padded + "=".repeat(padLen))) as Partial<SharePayload>
        if (typeof parsed.m !== "string" || !Array.isArray(parsed.s)) {
            return { kind: "invalid", reason: "That doesn’t look like a valid challenge code." }
        }
        return createDuelChallenge(parsed.m, parsed.s as readonly CipherStep[])
    } catch {
        return { kind: "invalid", reason: "Couldn’t read that challenge code." }
    }
}
