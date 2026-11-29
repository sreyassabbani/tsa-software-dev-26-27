import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowRight, Columns2, FlaskConical, ScanSearch } from "lucide-react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { buttonVariants } from "@/components/ui/button"

export const Route = createFileRoute("/about")({ component: AboutReframe })

const steps = [
    {
        title: "Try an idea",
        detail: "Build a rule and see what it can handle.",
        Icon: FlaskConical
    },
    { title: "Spot the clue", detail: "Make a decision in a new situation.", Icon: ScanSearch },
    {
        title: "Compare the evidence",
        detail: "See whether a changed fact changes your decision.",
        Icon: Columns2
    }
]

function AboutReframe() {
    return (
        <Screen width="wide" top={<LabTopBar title="About Reframe" />}>
            <h1 className="scene-title mt-3">Knowing when to use what you know</h1>
            <p className="mt-4 max-w-prose text-lg">
                A student can explain an idea in class and miss the chance to use it outside the
                lesson. This gap is called inert knowledge. Reframe gives high school students
                practice spotting when an idea applies.
            </p>
            <section className="mt-6 border-rule border-t pt-4">
                <h2 className="editorial-sub">How the practice works</h2>
                <ol className="mt-3 grid gap-2 md:grid-cols-3">
                    {steps.map(({ title, detail, Icon }) => (
                        <li key={title} className="sheet flex items-start gap-3">
                            <Icon aria-hidden="true" className="mt-1 size-6 shrink-0 text-accent" />
                            <div>
                                <strong>{title}</strong>
                                <p className="mt-1 text-ink-soft">{detail}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>
            <section className="mt-6 border-rule border-t pt-4">
                <h2 className="editorial-sub">The TSA challenge</h2>
                <p className="mt-3">
                    TSA asks teams to build software that improves how people learn, teach,
                    practice, or develop a skill. Reframe helps students recognize when familiar
                    knowledge can help with an unfamiliar problem.
                </p>
                <a
                    className="nav-link"
                    href="https://tsaweb.org/Competitions/Themes-and-Problems?hspage=3"
                >
                    Read the TSA Software Development prompt
                </a>
            </section>
            <section className="mt-6 border-rule border-t pt-4">
                <h2 className="editorial-sub">Use it with a class</h2>
                <p className="mt-3">
                    Ask students to complete the meetup and recap on their own. When the comparison
                    opens, ask them which detail changed and whether their original reasons
                    accounted for it. On a later day, ask them to try the festival shortlist before
                    discussing the connection. Use the learning record to review their first
                    decisions together.
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4">
                    <Link to="/follow-up" className="nav-link">
                        Open the festival task
                    </Link>
                    <Link to="/review" className="nav-link">
                        Open the learning record
                    </Link>
                </div>
            </section>
            <Link to="/labs/secret-messages" className={buttonVariants({ className: "mt-6" })}>
                Try the meetup <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
        </Screen>
    )
}
