import { Link } from "@tanstack/react-router"
import { ArrowRight, BookOpen, Flame, Zap } from "lucide-react"
import {
    type LearnerRecord,
    learnerIdeas,
    questionStatus,
    snagScore,
    streakDays,
    xpLevel
} from "@/app/lib/learner-record"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export { questionStatus }

type RecordProps = { record: LearnerRecord }

export function WelcomeBack({ record }: RecordProps) {
    if (!record.length) return null
    const outcome = record.findLast(({ kind }) => kind === "snag-broke" || kind === "rule-held")
    const line =
        outcome?.kind === "snag-broke" && outcome.place.trim().split(/\s+/).length <= 5
            ? `Last time you sent them to ${outcome.place}. Rematch?`
            : outcome?.kind === "rule-held"
              ? "Your idea held up. Got another?"
              : "Ready to try another idea?"
    const resume = questionStatus(record, "fair-elections") === "in progress"

    return (
        <Card owner="snag" className="flex flex-wrap items-center gap-3">
            <Snag mood={outcome?.kind === "rule-held" ? "impressed" : "thinking"} size={48} />
            <SnagBubble>{line}</SnagBubble>
            {resume ? (
                <Link
                    to="/labs/fair-elections"
                    search={{ words: undefined, by: undefined }}
                    className={buttonVariants({ className: "sm:ml-auto" })}
                >
                    <ArrowRight size={18} aria-hidden="true" />
                    Continue
                </Link>
            ) : null}
        </Card>
    )
}

export function IdeaShelf({ record, showEmpty = false }: RecordProps & { showEmpty?: boolean }) {
    const ideas = learnerIdeas(record)
    if (!ideas.length && !showEmpty) return null

    return (
        <section className="grid gap-3">
            <h2 className="editorial-sub">Your ideas</h2>
            {ideas.length ? (
                <ul className="grid gap-3">
                    {ideas.map(({ id, sentence, name, year }) => (
                        <li key={id}>
                            <Card
                                owner="you"
                                className={
                                    name
                                        ? "grid grid-cols-[minmax(0,1fr)_minmax(6.5rem,34%)] items-stretch gap-3"
                                        : undefined
                                }
                            >
                                <p className="self-center font-semibold text-you-edge">
                                    <q>{sentence}</q>
                                </p>
                                {name && (
                                    <p className="grid content-center rounded-tile border border-gold bg-gold-soft p-2 text-sm">
                                        <BookOpen
                                            size={16}
                                            className="mb-1 text-gold-edge"
                                            aria-hidden="true"
                                        />
                                        <strong>{name}</strong>
                                        <span>{year}</span>
                                    </p>
                                )}
                            </Card>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="rounded-card border-2 border-rule bg-surface p-4 text-ink-soft">
                    Finish a question to save your first idea.
                </p>
            )}
        </section>
    )
}

export function SnagScore({ record, showEmpty = false }: RecordProps & { showEmpty?: boolean }) {
    if (!record.length && !showEmpty) return null
    const { snag, you } = snagScore(record)
    return (
        <div className="inline-flex flex-wrap items-center gap-2 font-bold">
            <Snag size={25} mood="found" />
            <span className="text-ink">Snag {snag}</span>
            <span aria-hidden="true">·</span>
            <span className="text-you-edge">You {you}</span>
        </div>
    )
}

export function XpStreak({
    record,
    today,
    showEmpty = false
}: RecordProps & { today: number; showEmpty?: boolean }) {
    if (!record.length && !showEmpty) return null
    const { xp, level } = xpLevel(record)
    const days = streakDays(record, today)
    return (
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-you-soft px-3 py-2 text-you-edge">
                <Zap size={16} aria-hidden="true" />
                <span>{xp} XP</span>
            </span>
            <span className="rounded-full bg-paper-deep px-3 py-2">Level {level}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-you-soft px-3 py-2 text-you-edge">
                <Flame size={16} aria-hidden="true" />
                <span>
                    {days} {days === 1 ? "day" : "days"} in a row
                </span>
            </span>
        </div>
    )
}
