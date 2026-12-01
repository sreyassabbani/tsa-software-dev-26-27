import { BookOpen, FlaskConical, MapPin, PenLine } from "lucide-react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Trail } from "@/components/stage/trail"
import { CardContent } from "./card-content"
import { owners, summary } from "./rows"
import { folded, milestones, note } from "./script"
import { activeCard, tries } from "./trail"
import { useNoteTrail } from "./use-note-trail"

const phases = [
    { label: milestones.write, Icon: PenLine },
    { label: milestones.test, Icon: FlaskConical },
    { label: milestones.history, Icon: BookOpen },
    { label: milestones.use, Icon: MapPin }
]

export function SecretNoteLab() {
    const actions = useNoteTrail()
    const { trail, results, refused, ready } = actions
    const kind = activeCard(trail).kind
    const phase =
        kind === "finished" || kind === "elsewhere"
            ? 3
            : kind === "history"
              ? 2
              : kind === "maya" || tries(trail).length
                ? 1
                : 0
    return (
        <Screen width="lab" className="note-lab" top={<LabTopBar title={note.title} />}>
            <ol aria-label={milestones.label} className="note-progress">
                {phases.map(({ label, Icon }, index) => (
                    <li key={label} aria-current={index === phase ? "step" : undefined}>
                        <Icon size={16} aria-hidden="true" />
                        {label}
                    </li>
                ))}
            </ol>
            <Trail
                cards={trail}
                ready={ready}
                pastLabel={() => folded.title}
                describe={(card) => ({
                    owner: owners[card.kind],
                    summary: summary(card, results[trail.indexOf(card)])
                })}
                renderCard={(_, at, mode) => (
                    <CardContent
                        trail={trail}
                        at={at}
                        results={results}
                        refused={refused}
                        actions={ready && mode === "active" ? actions : undefined}
                    />
                )}
            />
        </Screen>
    )
}
