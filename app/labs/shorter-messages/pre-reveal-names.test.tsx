import { describe, expect, mock, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import type { StandardVisual, Timeline } from "@/engine/timeline"
import { arsenal, cruxFor, open, PRESET_TABLES } from "@/labs/shorter-messages"
import { sardinasPatterson } from "@/labs/shorter-messages/history"
import { failureExplanation, failureRows, judge, knowsAt } from "@/labs/shorter-messages/verdict"
import { CompressionVisual } from "./collision-view"
import { SurvivalHeading } from "./survival-heading"

// The top bar's link needs a router; a plain anchor is enough to read the words on screen.
mock.module("@tanstack/react-router", () => ({
    Link: ({ children }: { children?: unknown }) => <a href="/">{children as string}</a>
}))
const { CompressionWorkbench } = await import("./workbench")
const { SurvivedView } = await import("./survived-view")

// The learner's methods and the people behind them. Sardinas and Patterson are the adversary's
// attack, so their credit may appear on a failure screen; it is stripped before the scan.
const METHOD_NAMES =
    /huffman|morse|vail|prefix|shannon|fano|kraft|deflate|\bzip\b|\bpng\b|ascii|fixed\.length|fixed\.width/i
const ATTACK_ONLY = /sardinas|patterson/i

const text = (html: string) => html.replace(/<[^>]*>/g, " ")
const scrub = (value: string) => value.replaceAll(sardinasPatterson.by, "")

function expectClean(label: string, value: string) {
    const visible = scrub(value)
    expect(visible.match(METHOD_NAMES)?.[0], `${label}: ${visible}`).toBeUndefined()
    // Anywhere but the attribution, the attack's inventors would also teach the answer.
    expect(visible.match(ATTACK_ONLY)?.[0], `${label}: ${visible}`).toBeUndefined()
}

function timelineText(timeline: Timeline<StandardVisual>) {
    return timeline.scenes.map(({ caption, visual }) => `${caption} ${JSON.stringify(visual)}`)
}

describe("nothing before the reveal names the learner's method", () => {
    const evidences = [PRESET_TABLES["short-common"], PRESET_TABLES.fixed].map((table) => {
        const verdict = judge(table, 1953)
        if (verdict.kind !== "judged" || verdict.outcome.kind !== "broken") throw new Error("setup")
        return verdict.outcome.evidence
    })

    test("the opening and crux scenes", () => {
        for (const caption of timelineText(open)) expectClean("open", caption)
        for (const evidence of evidences) {
            for (const caption of timelineText(cruxFor(evidence))) expectClean("crux", caption)
        }
    })

    test("every attack's name, credit and date", () => {
        for (const technique of arsenal.techniques) {
            expectClean(technique.id, `${technique.name} ${technique.by} ${technique.when ?? ""}`)
        }
    })

    test("only the ambiguity attack credits a person, and it is not the learner's method", () => {
        const credited = arsenal.techniques.filter((t) => ATTACK_ONLY.test(t.by))
        expect(credited.map((t) => t.id)).toEqual(["ambiguity"])
    })

    test("the failure rows and explanations", () => {
        for (const evidence of evidences) {
            expectClean("explanation", failureExplanation(evidence))
            expectClean(
                "rows",
                failureRows(evidence)
                    .map((r) => `${r.label} ${r.value}`)
                    .join(" ")
            )
            expectClean(
                "visual",
                text(
                    renderToStaticMarkup(
                        <CompressionVisual evidence={evidence} table={PRESET_TABLES.fixed} />
                    )
                )
            )
        }
    })

    test("the workbench in every era, and the buttons after a verdict", () => {
        for (const era of [1844, 1952, 1953]) {
            const html = renderToStaticMarkup(
                <CompressionWorkbench
                    table={PRESET_TABLES.fixed}
                    era={String(era)}
                    knows={knowsAt(era)}
                    onChange={() => {}}
                    onTest={() => {}}
                />
            )
            expectClean(`workbench ${era}`, text(html))
        }
        expectClean("survival", text(renderToStaticMarkup(<SurvivalHeading uniquelyDecodable />)))
    })

    test("a survived screen that has not passed every attack shows no predecessor", () => {
        const cases: [string, keyof typeof PRESET_TABLES, number][] = [
            ["ambiguous in 1844", "short-common", 1844],
            ["ambiguous in 1952", "short-common", 1952],
            ["readable but long in 1844", "fixed", 1844],
            ["shortest, attacks still to come", "huffman", 1844],
            ["shortest, in 1952", "huffman", 1952]
        ]
        for (const [label, preset, era] of cases) {
            const verdict = judge(PRESET_TABLES[preset], era)
            if (verdict.kind !== "judged" || verdict.outcome.kind !== "survived") {
                throw new Error(`${label} should survive`)
            }
            const html = renderToStaticMarkup(
                <SurvivedView
                    era={era}
                    table={PRESET_TABLES[preset]}
                    invention={verdict.invention}
                    outcome={verdict.outcome}
                    found={verdict.found}
                    onNext={() => {}}
                    onReveal={() => {}}
                />
            )
            expectClean(label, text(html))
            expect(html, label).not.toContain("You just invented")
            expect(html, label).not.toContain("Theirs")
        }
    })

    test("a code that passed every attack does get its predecessor", () => {
        const verdict = judge(PRESET_TABLES.huffman, 1953)
        if (verdict.kind !== "judged" || verdict.outcome.kind !== "survived")
            throw new Error("setup")
        const html = renderToStaticMarkup(
            <SurvivedView
                era={1953}
                table={PRESET_TABLES.huffman}
                invention={verdict.invention}
                outcome={verdict.outcome}
                found={verdict.found}
                onNext={() => {}}
                onReveal={() => {}}
            />
        )
        expect(html).toContain("You just invented")
    })
})
