import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { evaluate, sampleOutcomes, samplePeople } from "@/labs/treatment-comparison"
import { opening } from "./script"

type Tray = "usual" | "treatment"

export function TwoTrays() {
    const [places, setPlaces] = useState<Record<string, Tray>>({})
    const usual = samplePeople.filter((person) => places[person.id] === "usual")
    const treatment = samplePeople.filter((person) => places[person.id] === "treatment")
    const full = usual.length === 4 && treatment.length === 4
    const outcomes = sampleOutcomes(1)
    const result = full
        ? evaluate(
              {
                  kind: "assigned",
                  usual: usual.map((p) => p.id),
                  treatment: treatment.map((p) => p.id)
              },
              outcomes
          )
        : undefined
    const place = (id: string, tray: Tray) => {
        setPlaces((old) => {
            if (old[id] === tray) {
                const next = { ...old }
                delete next[id]
                return next
            }
            if (Object.values(old).filter((value) => value === tray).length >= 4) return old
            return { ...old, [id]: tray }
        })
    }
    return (
        <Card owner="you" className="grid gap-3">
            <p>{opening.body}</p>
            <p>{opening.disclaimer}</p>
            <ul className="grid gap-2">
                {samplePeople.map((person) => (
                    <li key={person.id} className="flex flex-wrap items-center gap-2">
                        <span>
                            Person {person.id} · {person.category}
                        </span>{" "}
                        {(["usual", "treatment"] as const).map((tray) => (
                            <Button
                                key={tray}
                                type="button"
                                tone={places[person.id] === tray ? "primary" : "quiet"}
                                aria-pressed={places[person.id] === tray}
                                onClick={() => place(person.id, tray)}
                            >
                                {opening[tray]}
                            </Button>
                        ))}
                        {full && (
                            <span>
                                {" "}
                                {opening.score}:{" "}
                                {outcomes[person.id]?.[places[person.id] ?? "usual"]}
                            </span>
                        )}
                    </li>
                ))}
            </ul>
            <p>
                {opening.usual}: {usual.length}/4
                {result && ` · ${opening.average}: ${result.usualMean}`}
            </p>
            <p>
                {opening.treatment}: {treatment.length}/4
                {result && ` · ${opening.average}: ${result.treatmentMean}`}
            </p>
            {!full && (
                <p className="text-sm text-ink-soft">
                    Place four in each group to see sample scores.
                </p>
            )}
        </Card>
    )
}
