import { FlaskConical, Globe, History, Pencil, SlidersHorizontal } from "lucide-react"
import { progress } from "./script"
import type { DinnerTrail } from "./trail"

const steps = [
    { label: progress.invent, icon: Pencil },
    { label: progress.test, icon: FlaskConical },
    { label: progress.improve, icon: SlidersHorizontal },
    { label: progress.meet, icon: History },
    { label: progress.apply, icon: Globe }
]

export function DinnerProgress({ trail }: { trail: DinnerTrail }) {
    const card = trail.at(-1)
    const active =
        card?.kind === "baseball" || card?.kind === "baseball-answer"
            ? 4
            : card?.kind === "history"
              ? 3
              : trail.some(({ kind }) => kind === "change")
                ? 2
                : trail.some(({ kind }) => kind === "read-back")
                  ? 1
                  : 0
    return (
        <ol aria-label={progress.label} className="dinner-progress">
            {steps.map(({ label, icon: Icon }, index) => (
                <li key={label} aria-current={index === active ? "step" : undefined}>
                    <Icon size={15} aria-hidden="true" />
                    {label}
                </li>
            ))}
        </ol>
    )
}
