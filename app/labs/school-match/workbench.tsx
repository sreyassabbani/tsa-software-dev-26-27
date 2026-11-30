/**
 * Where the learner builds a matching rule from two raw choices: who moves first,
 * and what happens to a seat once it is filled. No choice names a historical
 * method (AGENTS.md rule 10); the name only appears in the reveal.
 */
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    createMatchRule,
    describeMatchRule,
    evaluateMatch,
    type MatchRule,
    sampleMarket
} from "@/labs/school-match"

type Proposer = MatchRule["proposer"]
type Seats = MatchRule["seats"]

const proposers: readonly { id: Proposer; label: string }[] = [
    { id: "students", label: "Students apply to their top choices first" },
    { id: "schools", label: "Schools offer seats to their top choices first" },
    { id: "one-list", label: "Go down one shared student list in order" }
]

const seatModes: readonly { id: Seats; label: string }[] = [
    { id: "locked", label: "Lock a seat the moment it is filled" },
    { id: "tentative", label: "Keep the seat open to more offers" }
]

export function SchoolWorkbench({
    proposer,
    seats,
    era,
    onChange,
    onTest
}: {
    proposer: Proposer | ""
    seats: Seats | ""
    era: string
    onChange: (next: { proposer: Proposer | ""; seats: Seats | "" }) => void
    onTest: (rule: MatchRule) => void
}) {
    const made = proposer && seats ? createMatchRule({ proposer, seats }) : undefined
    const rule = made?.kind === "valid" ? made.rule : undefined
    // Placing the sample students live lets the learner see what the rule does before Snag tests it.
    const match = rule ? evaluateMatch(sampleMarket, rule) : undefined

    return (
        <Screen
            width="wide"
            top={<LabTopBar title="Who Gets Which School" detail={era} />}
            dock={
                <div className="workbench-actions">
                    <Button width="full" disabled={!rule} onClick={() => rule && onTest(rule)}>
                        Send it
                    </Button>
                </div>
            }
        >
            <h1 className="editorial-title">
                How should four schools and four students be matched?
            </h1>
            <p className="mt-3 max-w-prose text-(length:--text-body) text-ink-soft leading-(--leading-body)">
                Each student ranks the schools, and each school ranks the students. One seat per
                school. Build a rule from the choices below.
            </p>
            <div className="workbench">
                <section className="flex flex-col gap-4" aria-label="Your matching rule">
                    <div className="flex flex-col gap-2">
                        <p className="section-label">1. Who makes the first move?</p>
                        {proposers.map((item) => (
                            <Button
                                key={item.id}
                                tone={proposer === item.id ? "primary" : "quiet"}
                                aria-pressed={proposer === item.id}
                                onClick={() => onChange({ proposer: item.id, seats })}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2">
                        <p className="section-label">2. What happens to early seats?</p>
                        {seatModes.map((item) => (
                            <Button
                                key={item.id}
                                tone={seats === item.id ? "primary" : "quiet"}
                                aria-pressed={seats === item.id}
                                onClick={() => onChange({ proposer, seats: item.id })}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </div>
                    {made?.kind === "invalid" ? (
                        <output className="paper-slip text-sm">{made.reason}</output>
                    ) : null}
                    {rule ? (
                        <div className="paper-slip">
                            <h2 className="mb-2 font-semibold">Here’s how your rule runs</h2>
                            <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
                                {describeMatchRule(rule).map((line) => (
                                    <li key={line}>{line}</li>
                                ))}
                            </ol>
                        </div>
                    ) : null}
                </section>

                <div className="workbench-evidence flex flex-col gap-5">
                    <section aria-labelledby="market-prefs">
                        <Kicker id="market-prefs">
                            Sample preferences (4 students, 4 schools)
                        </Kicker>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <div className="paper-slip text-sm">
                                <h3 className="mb-1 font-semibold">Students</h3>
                                <ul className="space-y-1 font-mono text-xs">
                                    {sampleMarket.students.map((student) => (
                                        <li key={student}>
                                            {student}:{" "}
                                            {sampleMarket.studentPrefs[student]?.join(" > ")}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="paper-slip text-sm">
                                <h3 className="mb-1 font-semibold">Schools</h3>
                                <ul className="space-y-1 font-mono text-xs">
                                    {sampleMarket.schools.map((school) => (
                                        <li key={school}>
                                            {school}:{" "}
                                            {sampleMarket.schoolPrefs[school]?.join(" > ")}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </section>
                    {match ? (
                        <section className="paper-slip" aria-label="Sample match result">
                            <h3 className="mb-2 font-semibold">Your placement</h3>
                            <ul className="grid grid-cols-2 gap-1 font-mono text-sm">
                                {sampleMarket.students.map((student) => (
                                    <li key={student}>
                                        {student} → {match[student]}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                    <AdversaryLine
                        era={era}
                        line="I’ll look for a student and school who’d both rather switch."
                    />
                </div>
            </div>
        </Screen>
    )
}
