import { expect, test } from "bun:test"
import { appendPracticeAttempt, type PracticeAttempt, readPracticeAttempts } from "./attempts"
import { challenges } from "./challenges"

const first = {
    id: "checkout-copy",
    action: "Hold the light",
    reason: "One slip is a copy."
} as const
const second = { id: "trip-pier", action: "Book Pier", reason: "Eight ranked it higher." } as const

test("cannot skip a case or replace a first decision", () => {
    expect(appendPracticeAttempt([], second)).toEqual([])
    const saved = appendPracticeAttempt([], first)
    expect(appendPracticeAttempt(saved, { ...first, action: "Bin 3" })).toBe(saved)
    expect(appendPracticeAttempt(saved, second)).toEqual([first, second])
})

test("restores a valid prefix without accepting missing reasons or reordered cases", () => {
    expect(readPracticeAttempts([second, first])).toEqual([])
    expect(readPracticeAttempts([first, { ...second, reason: " " }])).toEqual([first])
    expect(readPracticeAttempts([first, { ...second, action: "x".repeat(401) }])).toEqual([first])
    expect(readPracticeAttempts(JSON.parse(JSON.stringify([first, second])))).toEqual([
        first,
        second
    ])
})

test("restores the learner’s marks alongside earlier submissions without marks", () => {
    const marked = { ...second, marked: [0, 2] } as const
    expect(readPracticeAttempts([first, marked])).toEqual([first, marked])
    expect(readPracticeAttempts([first, { ...second, marked: [1, 1] }])).toEqual([first])
    expect(readPracticeAttempts([first, { ...second, marked: [3] }])).toEqual([first])
})

test("finishes at the last case and retains the original text", () => {
    const all: PracticeAttempt[] = challenges.map(({ id }) => ({
        id,
        action: first.action,
        reason: first.reason
    }))
    expect(readPracticeAttempts(all)).toEqual(all)
    expect(appendPracticeAttempt(all, first)).toBe(all)
})
