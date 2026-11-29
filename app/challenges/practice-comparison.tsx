import { Link } from "@tanstack/react-router"
import { Check } from "lucide-react"
import { Tally } from "@/components/stage/tally"
import { buttonVariants } from "@/components/ui/button"
import type { PracticeAttempt } from "@/labs/mixed-challenges/attempts"
import {
    challenges,
    type PracticeChallenge,
    pickup,
    recordLabel
} from "@/labs/mixed-challenges/challenges"
import { countRemaining, possibleBins } from "@/labs/mixed-challenges/records"

const groups = [
    { title: "Return the stage light", cases: [challenges[0], challenges[3]] },
    { title: "Book a replacement trip", cases: [challenges[1], challenges[4]] },
    { title: "Direct the late crew", cases: [challenges[2]] }
] as const

function Evidence({ challenge }: { challenge: PracticeChallenge }) {
    if (challenge.kind === "checkout") {
        const slip = challenge.records[1]
        const bins = possibleBins(challenge.records)
        return (
            <>
                <h3 className="font-semibold">
                    {slip?.source === "intake"
                        ? "Slip copied from intake"
                        : "Slip written separately"}
                </h3>
                <p>
                    {bins.length === 1
                        ? `Bin ${bins[0]} is supported. Two separate records say 3, and at most one can be wrong.`
                        : "Either bin is possible. Both slips saying 3 came from one source, so the notes saying 8 could be the one correct record."}
                </p>
            </>
        )
    }

    if (challenge.kind === "trip") {
        const tally = countRemaining(challenge.ballots)
        const pick = tally.Park > tally.Pier ? "Park" : "Pier"
        return (
            <>
                <h3 className="font-semibold">
                    Lake voters ranked {challenge.ballots[0]?.ranking[1]} next
                </h3>
                <p>
                    {pick} is supported. Comparing the remaining options gives Park {tally.Park} and
                    Pier {tally.Pier}. The first-choice totals stayed the same.
                </p>
                <Tally
                    entries={[
                        { label: "Park", count: tally.Park },
                        { label: "Pier", count: tally.Pier }
                    ]}
                    highlight={pick}
                    scaleMax={tally.Park + tally.Pier}
                />
            </>
        )
    }

    return (
        <>
            <h3 className="font-semibold">The pickup schedule</h3>
            <p>
                Send them to the caretaker. The bus arrives at {pickup.busArrives}, after the desk
                closes and before the caretaker leaves.
            </p>
        </>
    )
}

export function PracticeComparison({ attempts }: { attempts: readonly PracticeAttempt[] }) {
    return (
        <>
            <p className="my-4 max-w-prose">
                Compare your first decisions with what the records support. For the paired cases,
                look at what changed and check whether your reason accounts for it.
            </p>
            {groups.map(({ title, cases }) => (
                <section key={title} className="mt-6">
                    <h2 className="mb-2 font-semibold">{title}</h2>
                    <div className="grid gap-3 md:grid-cols-2">
                        {cases.map((challenge) => {
                            const attempt = attempts.find(({ id }) => id === challenge.id)
                            return (
                                <article key={challenge.id} className="sheet min-w-0 space-y-2">
                                    <Evidence challenge={challenge} />
                                    <dl className="space-y-2 break-words border-rule border-t pt-3">
                                        <div>
                                            <dt className="font-semibold">Your decision</dt>
                                            <dd className="whitespace-pre-wrap">
                                                {attempt?.action}
                                            </dd>
                                        </div>
                                        {attempt?.marked && attempt.marked.length > 0 && (
                                            <div>
                                                <dt className="font-semibold">
                                                    Records you marked
                                                </dt>
                                                <dd>
                                                    <ul className="mt-1 flex flex-wrap gap-2">
                                                        {attempt.marked.map((slot) => (
                                                            <li
                                                                key={slot}
                                                                className="inline-flex items-center gap-1 rounded border border-rule bg-paper px-2 py-1 text-sm"
                                                            >
                                                                <Check
                                                                    aria-hidden="true"
                                                                    className="size-3.5 shrink-0 text-accent"
                                                                />
                                                                {recordLabel(challenge, slot)}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </dd>
                                            </div>
                                        )}
                                        <div>
                                            <dt className="font-semibold">Your reason</dt>
                                            <dd className="whitespace-pre-wrap">
                                                {attempt?.reason}
                                            </dd>
                                        </div>
                                    </dl>
                                </article>
                            )
                        })}
                    </div>
                </section>
            ))}
            <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/follow-up" className={buttonVariants()}>
                    Try one more situation
                </Link>
                <Link to="/review" className={buttonVariants({ tone: "quiet" })}>
                    See your learning record
                </Link>
                <Link to="/" className={buttonVariants({ tone: "quiet" })}>
                    Back to Reframe
                </Link>
                <Link to="/about" className={buttonVariants({ tone: "bare" })}>
                    How Reframe teaches
                </Link>
            </div>
        </>
    )
}
