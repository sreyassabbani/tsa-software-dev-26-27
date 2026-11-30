import { Link } from "@tanstack/react-router"
import { Check, CircleAlert, Mail, Ticket } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import {
    type FestivalDecision,
    festivalProgram,
    festivalResult
} from "@/labs/mixed-challenges/festival"

export function FestivalReview({
    decision,
    programCode = festivalProgram.code,
    showNavigation = true
}: {
    decision: FestivalDecision
    programCode?: string
    showNavigation?: boolean
}) {
    const result = festivalResult(decision, programCode)
    const published = decision.entries.filter(({ code }) => code)
    return (
        <>
            <div className="my-5 grid items-start gap-4 md:grid-cols-2">
                <section className="sheet space-y-3">
                    <h2 className="flex items-center gap-2 font-semibold">
                        <Ticket aria-hidden="true" className="size-5" />
                        What the public saw
                    </h2>
                    {published.length > 0 ? (
                        <ul className="flex flex-wrap gap-2">
                            {published.map(({ code }, index) => (
                                <li
                                    key={`${index}-${code}`}
                                    className="rounded border border-rule bg-paper px-3 py-2 font-mono"
                                >
                                    {code}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>The shortlist had no codes.</p>
                    )}
                    <p className="text-sm text-ink-soft">
                        Last week’s program listed {festivalProgram.name} as {programCode}.
                    </p>
                    <p>
                        {result.exposed
                            ? `Anyone who saw both notices could match ${programCode} to ${festivalProgram.name}.`
                            : `None of the published codes matched ${festivalProgram.name}’s entry in last week’s program.`}
                    </p>
                </section>
                <section className="sheet space-y-3">
                    <h2 className="flex items-center gap-2 font-semibold">
                        <Mail aria-hidden="true" className="size-5" />
                        What the finalists could check
                    </h2>
                    <ul className="space-y-3">
                        {result.deliveries.map(({ slip, known, sendPrivately, outcome }) => (
                            <li key={slip} className="flex items-start gap-2">
                                {outcome === "found" ? (
                                    <Check
                                        aria-hidden="true"
                                        className="mt-0.5 size-5 shrink-0 text-pass"
                                    />
                                ) : (
                                    <CircleAlert
                                        aria-hidden="true"
                                        className="mt-0.5 size-5 shrink-0 text-ink-soft"
                                    />
                                )}
                                <div>
                                    <p>
                                        <b>{slip}</b> ·{" "}
                                        {sendPrivately
                                            ? `Received ${known} privately`
                                            : `Had only the original slip`}
                                    </p>
                                    <p>
                                        {outcome === "found" && "Could confirm they advanced."}
                                        {outcome === "missing" &&
                                            "Could not find their code on the list."}
                                        {outcome === "ambiguous" &&
                                            "Saw the same code twice and could not tell which entry was theirs."}
                                        {outcome === "misleading" &&
                                            "Could mistake another finalist’s entry for their own."}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
            <section className="max-w-prose space-y-2">
                <h2 className="font-semibold">Your reason</h2>
                <blockquote className="break-words border-rule border-l-2 pl-3">
                    {decision.reason}
                </blockquote>
                <p>
                    In the recap, a symbol could connect a chat to a public post. Here, a slip
                    number can connect two notices. Compare the detail you noticed with the one that
                    mattered here.
                </p>
            </section>
            {showNavigation && (
                <div className="mt-6 flex flex-wrap gap-3">
                    <Link to="/review" className={buttonVariants()}>
                        See your learning record
                    </Link>
                    <Link to="/" className={buttonVariants({ tone: "quiet" })}>
                        Back to Reframe
                    </Link>
                </div>
            )}
        </>
    )
}
