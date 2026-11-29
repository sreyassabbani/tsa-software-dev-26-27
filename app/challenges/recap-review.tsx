import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@/components/ui/button"
import {
    draftBadges,
    nameRecapBadge,
    type RecapBadge,
    type RecapDecision,
    recapEditions
} from "@/labs/secret-messages/recap-practice"
import { readStory } from "@/labs/secret-messages/story"

function RecapOutcome({
    decision,
    publicBadge
}: {
    decision: RecapDecision
    publicBadge: RecapBadge
}) {
    if (decision.kind === "leave-out")
        return <p>The joke stayed out of the recap, so viewers had no chat to connect to Jules.</p>

    const reading = readStory(decision.badges, publicBadge)
    const line = reading.linkedLines[0]
    return (
        <>
            <p>
                You shared the chat with {nameRecapBadge(decision.badges[0])} and{" "}
                {nameRecapBadge(decision.badges[1])}.
            </p>
            {line ? (
                reading.speakersDistinct ? (
                    <>
                        <p>
                            A viewer saw Jules’s {nameRecapBadge(publicBadge)} symbol on this line.
                        </p>
                        <blockquote className="border-rule border-l-2 pl-3">
                            “{line.line}”
                        </blockquote>
                    </>
                ) : (
                    <p>
                        A viewer saw Jules’s {nameRecapBadge(publicBadge)} symbol on both speakers’
                        lines.
                    </p>
                )
            ) : (
                <p>Neither speaker’s symbol matched Jules’s public post.</p>
            )}
            {!reading.speakersDistinct && <p>Both speakers looked the same in the recap.</p>}
        </>
    )
}

export function RecapReview({ decisions }: { decisions: readonly [RecapDecision, RecapDecision] }) {
    return (
        <>
            <p className="my-4 max-w-prose">
                The original chat used the same symbols in both editions. The only thing that
                changed was the symbol on Jules’s earlier public post.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
                {recapEditions.map((publicBadge, index) => {
                    const decision = decisions[index as 0 | 1]
                    const original = readStory(draftBadges, publicBadge)
                    return (
                        <section key={publicBadge} className="sheet min-w-0 space-y-3">
                            <h2 className="font-semibold">Edition {index + 1}</h2>
                            <p>
                                Earlier post{" "}
                                <b>
                                    {publicBadge} {nameRecapBadge(publicBadge)}
                                </b>
                                {" · "} Original chat{" "}
                                <b>
                                    {draftBadges
                                        .map((badge) => `${badge} ${nameRecapBadge(badge)}`)
                                        .join(" · ")}
                                </b>
                            </p>
                            <p>
                                {original.linkedLines.length > 0
                                    ? "The original chat gave viewers a symbol they could connect to Jules."
                                    : "The original chat had no symbol that viewers could connect to Jules."}
                            </p>
                            <div className="space-y-2 border-rule border-t pt-3">
                                <h3 className="font-semibold">What happened with your draft</h3>
                                <RecapOutcome decision={decision} publicBadge={publicBadge} />
                                <p className="break-words">
                                    <strong>Your reason</strong>
                                    <br />
                                    {decision.reason}
                                </p>
                            </div>
                        </section>
                    )
                })}
            </div>
            <section className="mt-6 max-w-prose">
                <h2 className="font-semibold">What the two situations have in common</h2>
                <p className="mt-2">
                    If two meetup notes use the same mark, someone who sees both can connect the
                    deliveries. Here, a matching symbol could connect a recap line to a public post.
                    In both situations, what someone can work out depends on what they can see
                    together.
                </p>
            </section>
            <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/mix" className={buttonVariants()}>
                    Try more situations
                </Link>
                <Link to="/" className={buttonVariants({ tone: "quiet" })}>
                    Back to Reframe
                </Link>
            </div>
        </>
    )
}
