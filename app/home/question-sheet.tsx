import { Dialog } from "@base-ui/react/dialog"
import { Link } from "@tanstack/react-router"
import { X } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { liveQuestions, upcomingPrompts } from "./questions"

export function QuestionSheet() {
    return (
        <Dialog.Root>
            <Dialog.Trigger render={<Button className="home-write" />}>Write yours</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop className="question-backdrop" />
                <Dialog.Popup className="question-sheet">
                    <header className="question-sheet-header">
                        <Dialog.Title>Pick a question</Dialog.Title>
                        <Dialog.Close
                            aria-label="Close"
                            className={buttonVariants({ tone: "bare", className: "min-w-11 px-2" })}
                        >
                            <X size={20} aria-hidden="true" />
                        </Dialog.Close>
                    </header>
                    <div className="question-options">
                        {liveQuestions.map(({ ask, icon: Icon, trackId }) => (
                            <Link
                                key={ask}
                                to="/tracks/$trackId"
                                params={{ trackId }}
                                className={buttonVariants({ width: "full" })}
                            >
                                <Icon size={20} aria-hidden="true" />
                                {ask}
                            </Link>
                        ))}
                    </div>
                    <section aria-labelledby="upcoming-questions" className="question-upcoming">
                        <h3 id="upcoming-questions">Coming soon</h3>
                        <ul>
                            {upcomingPrompts.map(({ ask, icon: Icon }) => (
                                <li key={ask}>
                                    <Icon size={18} aria-hidden="true" />
                                    {ask}
                                </li>
                            ))}
                        </ul>
                    </section>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
