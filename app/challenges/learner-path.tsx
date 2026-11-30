import { Check, ClipboardList, Mail, MessageCircle, Ticket } from "lucide-react"
import { type learnerPath, lessonSteps } from "@/app/lib/learner-path"

const icons = { meetup: Mail, recap: MessageCircle, mixed: ClipboardList, festival: Ticket }

export function LearnerPath({ path }: { path: ReturnType<typeof learnerPath> }) {
    return (
        <section className="home-section" aria-labelledby="practice-path">
            <h2 id="practice-path" className="editorial-sub">
                Your practice path
            </h2>
            <ol className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {lessonSteps.map(({ id, title, task }) => {
                    const Icon = icons[id]
                    const complete = path.done[id]
                    const current = path.next === id
                    return (
                        <li
                            key={id}
                            aria-current={current ? "step" : undefined}
                            className={`path-step ${current ? "path-step-current" : ""}`}
                        >
                            <Icon
                                aria-hidden="true"
                                className="mt-0.5 size-5 shrink-0 text-accent"
                            />
                            <div className="min-w-0">
                                <h3 className="font-semibold leading-snug">{title}</h3>
                                <p className="text-sm leading-snug text-ink-soft">{task}</p>
                                {complete ? (
                                    <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                                        <Check aria-hidden="true" className="size-4 text-pass" />
                                        Complete
                                    </p>
                                ) : current ? (
                                    <p className="mt-1 text-sm font-semibold text-accent">
                                        Up next
                                    </p>
                                ) : null}
                            </div>
                        </li>
                    )
                })}
            </ol>
        </section>
    )
}
