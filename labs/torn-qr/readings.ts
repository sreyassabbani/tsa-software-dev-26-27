/** Readings of a description that send the same bits for every message are one reading. */
import { formatBits } from "./code"
import { describeQrRule } from "./describe"
import { buildCodebook } from "./encode"
import { checkCodebook, type QrFriendCheck } from "./friend"
import type { QrRule } from "./rule"

export type QrReading = {
    readonly rule: QrRule
    readonly description: readonly string[]
    readonly friend: QrFriendCheck
}

/** Two rules behave the same exactly when this matches: all 16 messages, bit for bit. */
export function behaviorOf(rule: QrRule): string {
    return buildCodebook(rule)
        .map(({ codeword }) => formatBits(codeword))
        .join(" ")
}

/** The distinct readings, in the order first given. */
export function mergeQrReadings(rules: readonly QrRule[]): readonly QrReading[] {
    const seen = new Map<string, QrReading>()
    for (const rule of rules) {
        const behavior = behaviorOf(rule)
        if (!seen.has(behavior)) {
            seen.set(behavior, {
                rule,
                description: describeQrRule(rule),
                friend: checkCodebook(buildCodebook(rule))
            })
        }
    }
    return [...seen.values()]
}
