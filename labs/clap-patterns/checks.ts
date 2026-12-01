import { type ClapTrace, evaluateClaps } from "./evaluate"
import type { ClapRule } from "./rule"
import { findUnevenWindows, type UnevenWindows } from "./windows"

export type ClapCheck = {
    readonly kind: "prefix" | "windows"
    readonly beats: number
    readonly claps: number
}

export type ClapEvidence =
    | { readonly kind: "invalid"; readonly reason: string }
    | {
          readonly kind: "prefix"
          readonly length: number
          readonly actual: number
          readonly ideal: number
      }
    | { readonly kind: "windows"; readonly windows: UnevenWindows }

export type ClapCheckResult = {
    readonly check: ClapCheck
    readonly trace: ClapTrace
    readonly evidence: ClapEvidence | undefined
    readonly passed: boolean
}

/** Compare each prefix to the ideal line, using integer arithmetic for the boundary. */
export function findPrefixError(pattern: readonly boolean[], claps: number) {
    let actual = 0
    for (let i = 0; i < pattern.length; i++) {
        if (pattern[i]) actual++
        const length = i + 1
        if (Math.abs(actual * pattern.length - length * claps) > pattern.length) {
            return { length, actual, ideal: (length * claps) / pattern.length }
        }
    }
}

export function runChecks(
    rule: ClapRule,
    checks: readonly ClapCheck[]
): readonly ClapCheckResult[] {
    return checks.map((check) => {
        const trace = evaluateClaps(rule, check.beats, check.claps)
        let evidence: ClapEvidence | undefined
        if (trace.kind === "invalid") evidence = { kind: "invalid", reason: trace.reason }
        else if (check.kind === "prefix") {
            const error = findPrefixError(trace.pattern, check.claps)
            if (error) evidence = { kind: "prefix", ...error }
        } else {
            const windows = findUnevenWindows(trace.pattern)
            if (windows) evidence = { kind: "windows", windows }
        }
        return { check, trace, evidence, passed: evidence === undefined }
    })
}
