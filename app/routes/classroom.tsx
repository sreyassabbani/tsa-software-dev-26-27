import { createFileRoute, Link } from "@tanstack/react-router"
import { BookOpen, ClipboardCheck, Ticket } from "lucide-react"
import { ClassVote } from "@/app/challenges/class-vote"
import { ClassCipherWar } from "@/app/challenges/class-war"
import { ClassroomReview } from "@/app/challenges/classroom-review"
import { LabTopBar, Screen } from "@/components/stage/screen"

export const Route = createFileRoute("/classroom")({ component: Classroom })

function Classroom() {
    return (
        <Screen width="wide" top={<LabTopBar title="Classroom" />}>
            <h1 className="scene-title mt-3">Talk about what students noticed</h1>
            <p className="my-4 max-w-prose">
                Use the meetup and recap for a first session. Return to the shortlist on a later
                day, then compare what students noticed before each reveal.
            </p>
            <ul className="grid gap-3 md:grid-cols-3">
                <li className="sheet space-y-2">
                    <BookOpen aria-hidden="true" className="size-5 text-accent" />
                    <h2 className="font-semibold">Start the lesson</h2>
                    <p className="text-sm text-ink-soft">
                        Let students make their own first decisions.
                    </p>
                    <Link to="/labs/secret-messages" className="nav-link">
                        Open the meetup
                    </Link>
                </li>
                <li className="sheet space-y-2">
                    <Ticket aria-hidden="true" className="size-5 text-accent" />
                    <h2 className="font-semibold">Try a later case</h2>
                    <p className="text-sm text-ink-soft">
                        Ask what students would publish and why.
                    </p>
                    <Link to="/follow-up" className="nav-link">
                        Open the festival task
                    </Link>
                </li>
                <li className="sheet space-y-2">
                    <ClipboardCheck aria-hidden="true" className="size-5 text-accent" />
                    <h2 className="font-semibold">Review the reasoning</h2>
                    <p className="text-sm text-ink-soft">
                        After the follow-up, have students export again from the same device so both
                        responses are in one file.
                    </p>
                    <Link to="/review" className="nav-link">
                        Open the learning record
                    </Link>
                </li>
            </ul>
            <ClassroomReview />
            <ClassVote />
            <ClassCipherWar />
            <details className="mt-6 border-rule border-t pt-3">
                <summary className="min-h-11 cursor-pointer font-semibold">
                    Discussion prompts
                </summary>
                <ul className="list-disc space-y-2 pl-5">
                    <li>Which exact detail mattered to this student?</li>
                    <li>When one detail changed, did their decision or their reason change?</li>
                    <li>
                        What new situation could you give them to check whether they notice it
                        again?
                    </li>
                </ul>
                <p className="mt-3 max-w-prose text-sm text-ink-soft">
                    These records show what a student wrote on a particular attempt. A later
                    unfamiliar task can help you see whether they can use the idea again.
                </p>
            </details>
        </Screen>
    )
}
