import { createFileRoute } from "@tanstack/react-router"
import { Utensils } from "lucide-react"
import { type ReactNode, useState } from "react"
import { StageKitGallery } from "@/app/dev/stage-kit-gallery"
import { DashboardGallery } from "@/app/home/dashboard-gallery"
import { CookingArt } from "@/components/art/cooking"
import { GroupDecisionsArt } from "@/components/art/group-decisions"
import { MedicineArt } from "@/components/art/medicine"
import { QrCodesArt } from "@/components/art/qr-codes"
import { RhythmArt } from "@/components/art/rhythm"
import { SearchArt } from "@/components/art/search"
import { SecretsArt } from "@/components/art/secrets"
import { VotingIconGallery } from "@/components/icons/voting-gallery"
import { BallotCards, VisibleProblem } from "@/components/stage/ballot-cards"
import { DetailPrompt, RulePrompt } from "@/components/stage/decision-prompt"
import { FailurePanel } from "@/components/stage/failure-panel"
import { GlyphRow, type GlyphState } from "@/components/stage/glyph"
import { IsoTile, type IsoTileState } from "@/components/stage/iso-tile"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { Objection, PinnedChecks, RuleReveal, RuleTransfer } from "@/components/stage/rule-evidence"
import {
    PlaybackControls,
    RuleSteps,
    TwoReadings,
    usePlayback
} from "@/components/stage/rule-playback"
import { ScenePlayer } from "@/components/stage/scene-player"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Snag, SnagBubble, type SnagMood } from "@/components/stage/snag"
import { Tally } from "@/components/stage/tally"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChoiceButton } from "@/components/ui/choice-button"
import { countOccurrences, rankCounts } from "@/engine/counting"
import { type FlowEvent, type FlowState, startFlow, transition } from "@/engine/flow"
import { type Beat, createTimeline, type StandardVisual, type Timeline } from "@/engine/timeline"

/**
 * Every primitive, with sample data clearly labeled as sample. This page is for
 * building and reviewing components; no lesson content lives here.
 */
export const Route = createFileRoute("/dev")({ component: Gallery })

const SAMPLE_TEXT = "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG"

const snagMoods = {
    reading: "Reading",
    found: "Found it",
    impressed: "Impressed",
    thinking: "Thinking"
} satisfies Record<SnagMood, string>

const isoTileSamples = {
    done: "Done",
    next: "Next",
    live: "Available",
    soon: "Coming soon",
    capstone: "Final question",
    "capstone-done": "Final question done"
} satisfies Record<IsoTileState, string>

const questionArt = [
    { title: "Group decisions", Art: GroupDecisionsArt },
    { title: "Secrets", Art: SecretsArt },
    { title: "QR codes", Art: QrCodesArt },
    { title: "Cooking", Art: CookingArt },
    { title: "Rhythm", Art: RhythmArt },
    { title: "Medicine", Art: MedicineArt },
    { title: "Search", Art: SearchArt }
]

const cardSamples = [
    {
        owner: "you",
        label: "You wrote",
        title: "Count the first choices",
        detail: "Pizza is the first choice of three friends."
    },
    {
        owner: "snag",
        label: "Snag found",
        title: "Four friends prefer tacos",
        detail: "Pizza still wins when you count only first choices."
    },
    {
        owner: "history",
        label: "History",
        title: "Points for each choice",
        detail: "Each place gets points based on its position on the ballot."
    }
] as const

const sampleTally = rankCounts(countOccurrences(SAMPLE_TEXT.replaceAll(" ", "")))
    .slice(0, 6)
    .map((entry) => ({ label: entry.item, count: entry.count }))

const sampleBeats: Record<Beat, Timeline<StandardVisual>> = {
    open: createTimeline("open", [
        {
            id: "problem",
            durationMs: 3500,
            caption: "Sample opening: a real problem and its stakes, with no solution.",
            visual: { kind: "title", kicker: "Sample · the problem", text: "A real problem" }
        },
        {
            id: "question",
            durationMs: 4000,
            caption: "Then one question.",
            visual: { kind: "glyphs", rows: ["THE QUICK", "BROWN FOX"] }
        }
    ]),
    crux: createTimeline("crux", [
        {
            id: "count",
            durationMs: 3500,
            caption: "Sample crux: the adversary shows its work.",
            visual: { kind: "tally", entries: sampleTally, highlight: sampleTally[0]?.label }
        },
        {
            id: "found",
            durationMs: 3000,
            caption: "Then it holds still on the smallest failure.",
            visual: { kind: "glyphs", rows: ["THE QUICK BROWN"], highlight: ["O"] }
        }
    ]),
    reveal: createTimeline("reveal", [
        {
            id: "name",
            durationMs: 4000,
            caption: "Sample reveal: who invented it first, and when.",
            visual: { kind: "title", kicker: "Sample · who", text: "Someone, long ago" }
        },
        {
            id: "compare",
            durationMs: 5000,
            caption: "Your invention beside theirs.",
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: ["A → D", "B → E", "C → F"] },
                right: { label: "Theirs", rows: ["A → D", "B → E", "C → F"] }
            }
        }
    ])
}

type SampleOutcome = { readonly kind: "broken" | "survived" }
type SampleState = FlowState<SampleOutcome, string>
type SampleEvent = FlowEvent<SampleOutcome, string>

function sampleEvents(state: SampleState): { label: string; event: SampleEvent }[] {
    const era = "era" in state ? state.era : 0
    return [
        { label: "begin", event: { type: "begin" } },
        { label: "submit", event: { type: "submit" } },
        {
            label: "judge: broken",
            event: { type: "judge", outcome: { kind: "broken" }, found: "sample method" }
        },
        {
            label: "judge: survived",
            event: { type: "judge", outcome: { kind: "survived" }, found: "sample method" }
        },
        { label: "repair", event: { type: "repair" } },
        { label: "next era", event: { type: "advanceEra", era: era + 100 } },
        { label: "reveal", event: { type: "reveal" } },
        { label: "apply", event: { type: "apply" } },
        { label: "finish", event: { type: "finish" } }
    ]
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mt-10 border-rule border-t pt-6">
            <Kicker>{title}</Kicker>
            <div className="mt-4 flex flex-col gap-4">{children}</div>
        </section>
    )
}

function DecisionSamples() {
    const [text, setText] = useState("")
    const [answer, setAnswer] = useState("")
    const playback = usePlayback(2)
    const ballots = [{ label: "Sample friend", choices: ["Pizza", "Thai"] }]
    const steps = ["Count the marks.", "Pick the largest total."]
    return (
        <>
            <Section title="Problem and sentence box">
                <VisibleProblem title="Sample dinner">
                    <BallotCards label="Sample ballots" ballots={ballots} />
                </VisibleProblem>
                <RulePrompt
                    text={text}
                    maxLength={400}
                    onChange={setText}
                    onRead={setAnswer}
                    onByHand={() => setAnswer("Enter steps by hand")}
                />
                {answer ? <output>{answer}</output> : null}
            </Section>
            <Section title="Read-back and two readings">
                <TwoReadings
                    left={<RuleSteps steps={steps} active={playback.current} split={1} />}
                    right={
                        <RuleSteps
                            steps={["Count the marks.", "Pick the smallest total."]}
                            active={playback.current}
                            split={1}
                        />
                    }
                />
                <PlaybackControls playback={playback} />
            </Section>
            <Section title="Missing detail">
                <DetailPrompt
                    question="Sample question: When should counting stop?"
                    maxLength={200}
                    onAnswer={setAnswer}
                />
            </Section>
            <Section title="Objection and pinned checks">
                <Objection judgment={<p>Is that fair?</p>}>
                    <BallotCards
                        label="Sample ballots"
                        ballots={ballots}
                        mark={(_, choice) =>
                            choice === "Thai"
                                ? { kind: "dropped" }
                                : { kind: "counted", value: "+1" }
                        }
                    />
                </Objection>
                <PinnedChecks
                    checks={[
                        {
                            id: "sample",
                            label: "Sample check",
                            status: "same",
                            evidence: "The same place wins."
                        }
                    ]}
                />
            </Section>
            <Section title="Reveal and transfer">
                <RuleReveal yours={<p>Your rule</p>} theirs={<p>A sample historical rule</p>} />
                <RuleTransfer yours={<p>Your winner</p>} official={<p>The published winner</p>}>
                    <p>Sample question: What changed?</p>
                </RuleTransfer>
            </Section>
        </>
    )
}

function Gallery() {
    const [playing, setPlaying] = useState<Beat | undefined>(undefined)
    const [flow, setFlow] = useState<SampleState>(() => startFlow(1500))
    const [refusal, setRefusal] = useState<string | undefined>(undefined)

    const send = (event: SampleEvent) => {
        const result = transition(flow, event)
        if (result.ok) {
            setFlow(result.state)
            setRefusal(undefined)
        } else {
            setRefusal(result.reason)
        }
    }

    const glyphStates: GlyphState[] = ["idle", "active", "found", "pass", "fail"]

    return (
        <Screen width="wide" top={<LabTopBar title="Component gallery · sample data" />}>
            <h1 className="editorial-title">Component gallery</h1>

            <Section title="Learner dashboard · samples">
                <DashboardGallery />
            </Section>

            <Section title="Shared lab cards · samples">
                <StageKitGallery />
            </Section>

            <Section title="Voting icons">
                <VotingIconGallery />
            </Section>

            <Section title="Type and color">
                <p className="editorial-sub">Section heading</p>
                <p>
                    Inter for the interface. <samp className="font-mono">01 ABC</samp> in JetBrains
                    Mono for data.
                </p>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                    <li className="text-accent">Active</li>
                    <li className="text-pass">✓ Passed</li>
                    <li className="text-fail">✗ Failed</li>
                </ul>
                <label className="block max-w-sm">
                    <span className="section-label">Sample field</span>
                    <input className="field mt-1" defaultValue="Focus to edit" />
                </label>
            </Section>

            <Section title="Buttons">
                <div className="flex flex-wrap gap-3">
                    <Button>Primary</Button>
                    <Button tone="snag">Snag</Button>
                    <Button tone="quiet">Quiet</Button>
                    <Button tone="bare">Bare</Button>
                    <Button data-press-preview="">Pressed</Button>
                    <Button disabled>Disabled</Button>
                </div>
                <Button width="full">Full width</Button>
                <div className="grid gap-3 sm:grid-cols-2">
                    <ChoiceButton aria-pressed={false} description="Count only these votes.">
                        First choices
                    </ChoiceButton>
                    <ChoiceButton aria-pressed>Second choices</ChoiceButton>
                </div>
            </Section>

            <Section title="Cards">
                <div className="grid gap-3 sm:grid-cols-3">
                    {cardSamples.map(({ owner, label, title, detail }) => (
                        <Card key={owner} owner={owner}>
                            <p className="owner-label font-bold text-xs uppercase tracking-wider">
                                {label}
                            </p>
                            <h3 className="mt-1 mb-1.5 text-[17px]">{title}</h3>
                            <p className="text-ink-soft text-sm">{detail}</p>
                        </Card>
                    ))}
                </div>
            </Section>

            <Section title="Isometric tiles · samples">
                <div className="flex flex-wrap gap-5">
                    {Object.entries(isoTileSamples).map(([state, label]) => (
                        <figure
                            key={state}
                            className="grid justify-items-center text-center text-sm"
                        >
                            <IsoTile state={state as IsoTileState} icon={Utensils} />
                            <figcaption>{label}</figcaption>
                        </figure>
                    ))}
                </div>
            </Section>

            <Section title="Snag">
                <div className="flex flex-wrap items-end gap-[18px]">
                    {(Object.keys(snagMoods) as SnagMood[]).map((mood) => (
                        <figure
                            key={mood}
                            className="text-center font-semibold text-ink-soft text-xs"
                        >
                            <Snag mood={mood} size={84} />
                            <figcaption>{snagMoods[mood]}</figcaption>
                        </figure>
                    ))}
                    <SnagBubble>Pizza wins. Four friends would rather have tacos.</SnagBubble>
                </div>
            </Section>

            <Section title="Question illustrations">
                <div className="flex flex-wrap gap-4">
                    {questionArt.map(({ title, Art }) => (
                        <figure className="w-[200px]" key={title}>
                            <div className="overflow-hidden rounded-card">
                                <Art />
                            </div>
                            <figcaption className="mt-2 text-ink-soft text-sm">{title}</figcaption>
                        </figure>
                    ))}
                </div>
            </Section>

            <Section title="Glyphs">
                <GlyphRow text="SAMPLE" />
                <GlyphRow text="STATES" stateAt={(_, index) => glyphStates[index % 5] ?? "idle"} />
                <GlyphRow text="0110 1001" size="sm" label="Sample bits" />
                <GlyphRow tokens={["11", "24", "★"]} size="sm" label="Sample symbols" />
            </Section>

            <Section title="Tally">
                <Tally
                    entries={sampleTally}
                    highlight={sampleTally[0]?.label}
                    caption={`Letter counts in a sample sentence (${SAMPLE_TEXT.length} characters).`}
                />
            </Section>

            <Section title="Failure panel">
                <FailurePanel
                    technique={{ name: "a sample technique", by: "Someone", when: "the 800s" }}
                    rows={[
                        { label: "Sent", value: "SAMPLE MESSAGE" },
                        { label: "Recovered", value: "SAMPLE MESSAGE" }
                    ]}
                    explanation="Sample explanation: the smallest concrete failure, in words a judge can check by eye."
                />
            </Section>

            <Section title="Predecessor card">
                <PredecessorCard
                    predecessor={{
                        kind: "recognized",
                        name: "A sample method",
                        by: "Someone",
                        year: "1553"
                    }}
                    yours={<GlyphRow text="ABC" size="sm" />}
                    theirs={<GlyphRow text="ABC" size="sm" />}
                />
                <PredecessorCard
                    predecessor={{ kind: "unknown" }}
                    yours={<GlyphRow text="XYZ" size="sm" />}
                />
            </Section>

            <Section title="Cinematic beats">
                <div className="flex flex-wrap gap-2">
                    {(["open", "crux", "reveal"] as const).map((beat) => (
                        <Button key={beat} tone="quiet" onClick={() => setPlaying(beat)}>
                            Play {beat} ({sampleBeats[beat].totalMs / 1000}s)
                        </Button>
                    ))}
                </div>
            </Section>

            <Section title="Lab flow">
                <pre className="overflow-x-auto rounded-tile bg-paper-deep p-3 font-mono text-xs">
                    {JSON.stringify(flow, null, 2)}
                </pre>
                {refusal ? <p className="text-fail text-sm">✗ {refusal}</p> : null}
                <div className="flex flex-wrap gap-2">
                    {sampleEvents(flow).map(({ label, event }) => (
                        <Button key={label} tone="quiet" onClick={() => send(event)}>
                            {label}
                        </Button>
                    ))}
                    <Button tone="bare" onClick={() => setFlow(startFlow(1500))}>
                        Reset
                    </Button>
                </div>
            </Section>

            <DecisionSamples />

            {playing ? (
                <ScenePlayer
                    timeline={sampleBeats[playing]}
                    onClose={() => setPlaying(undefined)}
                />
            ) : null}
        </Screen>
    )
}
