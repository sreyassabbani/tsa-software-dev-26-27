import { describe, expect, test } from "bun:test"
import { arsenal } from "@/labs/secret-messages"
import {
    attack,
    change,
    compare,
    detail,
    elsewhere,
    hand,
    history,
    maya,
    note,
    retry,
    reveals,
    steps,
    techniques,
    unreadable,
    years
} from "./script"
import { splitOpening } from "./sentences"

const words = (text: string) => text.trim().split(/\s+/).length
const sentences = (text: string) => text.split(/(?<=[.?!])\s+/).filter(Boolean)

describe("text budget (AGENTS.md rule 15)", () => {
    test("headings are eight words or fewer", () => {
        for (const heading of [
            note.title,
            note.subtitle,
            ...Object.values(reveals).map(({ name }) => name),
            elsewhere.geocache.label,
            elsewhere.goldBug.label
        ]) {
            expect(words(heading)).toBeLessThanOrEqual(8)
        }
    })

    test("Snag says twelve words or fewer", () => {
        const lines = [
            note.snag,
            note.nudge,
            attack.read,
            retry.opening,
            ...Object.values(years).map(({ speech }) => speech)
        ]
        for (const line of lines) expect(words(line)).toBeLessThanOrEqual(12)
    })

    test("anything past one sentence sits behind a tap", () => {
        // Year lines and reveal comparisons open from a tap; the visible line is one sentence.
        for (const line of [
            note.prompt,
            history.exact,
            elsewhere.geocache.body,
            elsewhere.tls.body
        ]) {
            expect(sentences(line)).toHaveLength(1)
        }
    })
})

describe("every card opening (rule 15)", () => {
    const openings = [
        hand.firstTitle,
        hand.anotherOpening,
        hand.wordsTitle,
        hand.moreTitle,
        hand.mismatchTitle,
        hand.unseenTitle,
        compare.edited,
        compare.next,
        compare.title,
        compare.handTitle,
        detail.title,
        unreadable.title,
        steps.opening,
        maya.yes,
        maya.stuck(1),
        change.opening,
        history.exact,
        history.noMatch,
        history.related,
        elsewhere.opening,
        elsewhere.answer,
        elsewhere.tls.finish
    ]
    test.each(openings)("the heading of “%s” is one short sentence", (opening) => {
        const [heading] = splitOpening(opening)
        expect(sentences(heading)).toHaveLength(1)
        expect(words(heading)).toBeLessThanOrEqual(8)
    })
})

describe("names stay out until the reveal (rule 10)", () => {
    const names = Object.values(reveals).flatMap(({ name }) =>
        name
            .toLowerCase()
            .split(/[^a-z]+/)
            .filter((word) => word.length >= 5)
    )
    const before = JSON.stringify([note, attack, retry, Object.values(techniques)]).toLowerCase()
    test.each(names)("%s is not named before the reveal", (name) => {
        expect(before).not.toContain(name)
    })
})

test("every technique Snag can use has a plain label and every year has an opening", () => {
    for (const { id, year } of arsenal.techniques) {
        expect(techniques[id]).toBeString()
        if (year >= 1586) expect(years[year as keyof typeof years]).toBeDefined()
    }
})
