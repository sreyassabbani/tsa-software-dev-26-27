import { createInvention, createQrRule } from "@/labs/torn-qr"
import type { Smudge } from "@/labs/torn-qr/smudge"
import { findSmudge } from "@/labs/torn-qr/smudge-search"

export function searchSmudges(input: unknown, tried: readonly Smudge[]) {
    const made = createQrRule(input)
    if (made.kind !== "valid") throw new Error(made.reason)
    const invention = createInvention(made.rule)
    if (invention.kind !== "valid") throw new Error(invention.reason)
    return findSmudge(invention.invention, tried)
}
