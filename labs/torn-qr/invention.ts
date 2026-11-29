/** An invention is a rule the friend can read, with the facts the attack and recognition need. */
import type { Measurement } from "../../engine/lab"
import { type CodeEntry, minimumDistance } from "./code"
import { buildCodebook } from "./encode"
import { checkCodebook, friendEvidence } from "./friend"
import type { QrRule } from "./rule"

export type QrInvention = {
    readonly rule: QrRule
    readonly codebook: readonly CodeEntry[]
    readonly codewordLength: number
    readonly minDistance: number
}

export type QrInventionResult =
    | { readonly kind: "valid"; readonly invention: QrInvention }
    | { readonly kind: "invalid"; readonly reason: string }

export function createInvention(rule: QrRule): QrInventionResult {
    const codebook = buildCodebook(rule)
    const friend = checkCodebook(codebook)
    if (friend.kind === "collision") return { kind: "invalid", reason: friendEvidence(friend) }
    const codewordLength = codebook[0]?.codeword.length ?? 0
    const minDistance = minimumDistance(codebook)
    return { kind: "valid", invention: { rule, codebook, codewordLength, minDistance } }
}

export function measure(invention: QrInvention): readonly Measurement[] {
    const ratio = Math.round((invention.codewordLength / 4) * 100) / 100
    return [
        {
            id: "codeword-bits",
            label: "Sends",
            value: invention.codewordLength,
            unit: "bits for 4",
            better: "lower"
        },
        {
            id: "overhead",
            label: "Cost",
            value: ratio,
            unit: "× as long",
            better: "lower"
        },
        {
            id: "distance",
            label: "Any two messages differ in",
            value: invention.minDistance,
            unit: "bits or more",
            better: "higher"
        }
    ]
}
