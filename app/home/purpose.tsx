import { BookOpen, ChartNoAxesColumn, FilePenLine, FileWarning, Wrench } from "lucide-react"

const learningStudy = {
    label: "Kapur’s study on learning math",
    url: "https://doi.org/10.1111/cogs.12107"
}

const steps = [
    { icon: FilePenLine, label: "Write it", owner: "you" },
    { icon: FileWarning, label: "Snag breaks it", owner: "snag" },
    { icon: Wrench, label: "Fix it", owner: "you" },
    { icon: BookOpen, label: "Meet the inventor", owner: "history" },
    { icon: ChartNoAxesColumn, label: "Try real data", owner: "you" }
] as const

export function Purpose() {
    return (
        <section className="home-purpose" aria-labelledby="home-purpose-title">
            <div>
                <h2 id="home-purpose-title">When the problem changes</h2>
                <p>You can remember every step of a drill and still get stuck on a new problem.</p>
                <a href={learningStudy.url}>{learningStudy.label}</a>
            </div>
            <ol className="home-steps" aria-label="How Reframe works">
                {steps.map(({ icon: Icon, label, owner }) => (
                    <li key={label} data-owner={owner}>
                        <span className="home-step-icon">
                            <Icon size={21} aria-hidden="true" />
                        </span>
                        <span>{label}</span>
                    </li>
                ))}
            </ol>
        </section>
    )
}
