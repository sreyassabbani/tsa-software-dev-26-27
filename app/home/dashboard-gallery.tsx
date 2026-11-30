import { Check } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { IdeaShelf, questionStatus, SnagScore, WelcomeBack, XpStreak } from "./dashboard"
import { dashboardSamples } from "./dashboard-samples"

const today = 20_787
const samples = dashboardSamples(today)
const choices = ["fresh", "mid", "veteran"] as const

export function DashboardGallery() {
    const [choice, setChoice] = useState<(typeof choices)[number]>("veteran")
    const record = samples[choice]
    const status = questionStatus(record, "fair-elections")

    return (
        <div id="learner-dashboard-samples" className="grid max-w-3xl gap-3">
            <div className="flex flex-wrap gap-2">
                {choices.map((name) => (
                    <Button
                        key={name}
                        aria-pressed={name === choice}
                        tone={name === choice ? "primary" : "quiet"}
                        className="capitalize"
                        onClick={() => setChoice(name)}
                    >
                        {name}
                    </Button>
                ))}
            </div>
            <WelcomeBack record={record} />
            <p className="flex flex-wrap items-center gap-2">
                Dinner
                <span className="inline-flex items-center gap-1 rounded-full bg-paper-deep px-2 py-1 text-sm font-semibold capitalize">
                    {status}
                    {status === "done" ? <Check size={16} aria-hidden="true" /> : null}
                </span>
            </p>
            <XpStreak record={record} today={today} />
            <SnagScore record={record} />
            <IdeaShelf record={record} />
        </div>
    )
}
