import { createFileRoute, Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { buttonVariants } from "@/components/ui/button"

export const Route = createFileRoute("/about")({ component: AboutReframe })

// Describes what the learner does, never which method they'll end up with (AGENTS.md rule 10).
const steps = [
    "You get a small problem with the data in front of you: seven friends, three places to eat, and everyone's choices in order.",
    "You say how they should decide, in your own words. If you'd rather, you can build it one step at a time.",
    "Reframe reads your sentence back as numbered steps and plays them on the votes, so you can check it understood you.",
    "Snag looks for a group of friends where your rule gives an answer most of them would argue with. You decide whether that's fair. If you change your rule, every group you've already seen is counted again.",
    "Then you find out who had your idea first, and run your rule, unchanged, on a real published vote."
]

function AboutReframe() {
    return (
        <Screen width="reading" top={<LabTopBar title="About Reframe" />}>
            <h1 className="scene-title mt-3">Say it in a sentence. Watch it run.</h1>
            <p className="mt-4 max-w-prose text-lg">
                Most of the ideas we learn about started as someone's plain answer to an ordinary
                problem. In Reframe you write your own answer first, see exactly what it does, and
                fix it when it breaks. The famous version comes last.
            </p>

            <section className="mt-6 border-rule border-t pt-4">
                <h2 className="editorial-sub">What happens in a lab</h2>
                <ol className="mt-3 grid list-decimal gap-2 pl-6 marker:text-ink-soft">
                    {steps.map((step) => (
                        <li key={step}>{step}</li>
                    ))}
                </ol>
            </section>

            <section className="mt-6 border-rule border-t pt-4">
                <h2 className="editorial-sub">Where the language model fits</h2>
                <p className="mt-3">
                    A language model does one job: it turns your sentence into a small rule
                    language. Our own code checks that rule, draws it, runs it and looks for where
                    it breaks. Nothing the model writes is shown to you, and the same sentence
                    always gives the same result. The step-by-step editor and the rehearsed
                    sentences work with no internet at all.
                </p>
            </section>

            <section className="mt-6 border-rule border-t pt-4">
                <h2 className="editorial-sub">The TSA challenge</h2>
                <p className="mt-3">
                    TSA asks teams to build software that improves how people learn, teach,
                    practice, or develop a skill. Reframe is practice at turning a hunch into a
                    method and testing it honestly.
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
                    Run a ranked vote or a cipher contest with the whole room, then talk about why
                    the results came out the way they did.
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4">
                    <Link to="/classroom" className="nav-link">
                        Open classroom tools
                    </Link>
                </div>
            </section>

            <Link
                to="/labs/fair-elections"
                search={{ words: undefined, by: undefined }}
                className={buttonVariants({ className: "mt-6" })}
            >
                Try it: seven friends, one dinner{" "}
                <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
        </Screen>
    )
}
