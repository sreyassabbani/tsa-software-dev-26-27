import { createFileRoute, Link } from "@tanstack/react-router"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { buttonVariants } from "@/components/ui/button"

export const Route = createFileRoute("/about")({ component: AboutReframe })

function AboutReframe() {
    return (
        <Screen top={<LabTopBar title="About Reframe" />}>
            <h1 className="scene-title mt-3">Knowing when to use what you know</h1>
            <p className="mt-4 max-w-prose text-lg">
                A student can explain an idea in class and miss the chance to use it outside the
                lesson. This gap is called inert knowledge. Reframe gives high school students
                practice spotting when an idea applies.
            </p>
            <section className="mt-6 border-rule border-t pt-4">
                <h2 className="editorial-sub">How the practice works</h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5">
                    <li>Try a rule in a lab and see the evidence it succeeds or fails on.</li>
                    <li>Make a decision in a new situation and explain which detail mattered.</li>
                    <li>
                        Compare your first answers with the evidence and see whether a changed
                        detail calls for a different decision.
                    </li>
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
                    accounted for it. Those answers show what students noticed on that attempt. A
                    later unfamiliar task would help show whether they can do it again.
                </p>
            </section>
            <Link to="/labs/secret-messages" className={buttonVariants({ className: "mt-6" })}>
                Try the meetup
            </Link>
        </Screen>
    )
}
