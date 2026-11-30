import { challenges } from "@/labs/mixed-challenges/challenges"
import type { DeviceProgress } from "./progress"

export const lessonSteps = [
    { id: "meetup", title: "Make a plan", task: "Secret meetup" },
    { id: "recap", title: "Use the idea", task: "Weekend recap" },
    { id: "mixed", title: "Compare cases", task: "New situations" },
    { id: "festival", title: "Try it again", task: "Festival shortlist" }
] as const

export function learnerPath(progress: DeviceProgress) {
    const done = {
        meetup: progress.completedLabs.includes("secret-messages"),
        recap: progress.recapPractice?.length === 2,
        mixed: progress.practiceAttempts?.length === challenges.length,
        festival: Boolean(progress.festival)
    }
    if (done.mixed) return { done, next: done.festival ? "review" : "festival" } as const
    if (done.recap || progress.practiceAttempts?.length) return { done, next: "mixed" } as const
    if (done.meetup || progress.recapPractice) return { done, next: "recap" } as const
    return { done, next: "meetup" } as const
}
