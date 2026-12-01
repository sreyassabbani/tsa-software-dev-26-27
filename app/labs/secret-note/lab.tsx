import { LabTopBar, Screen } from "@/components/stage/screen"
import { Trail } from "@/components/stage/trail"
import { CardContent } from "./card-content"
import { owners, summary } from "./rows"
import { folded, note } from "./script"
import { useNoteTrail } from "./use-note-trail"

export function SecretNoteLab() {
    const actions = useNoteTrail()
    const { trail, results, refused, ready } = actions
    return (
        <Screen width="wide" className="dinner-lab note-lab" top={<LabTopBar title={note.title} />}>
            <Trail
                cards={trail}
                ready={ready}
                pastLabel={folded.title}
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
