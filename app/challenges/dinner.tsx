import { useState } from "react"
import { Button } from "@/components/ui/button"
import { type Badges, conversation } from "@/labs/secret-messages/story"

const choices = [
    ["☄", "Comet"],
    ["✿", "Flower"],
    ["☂", "Umbrella"],
    ["♞", "Knight"],
    ["", "None"]
] as const
export function PublicPost({ mark }: { mark: string }) {
    return (
        <p className="sheet">
            <b>{mark} Jules</b> · Friday photo dump.
        </p>
    )
}

export function Dinner({
    badges: original,
    mark,
    decide
}: {
    badges: Badges
    mark: string
    decide: (next: Badges | undefined) => void
}) {
    const [badges, setBadges] = useState<Badges>(original)
    const [editing, setEditing] = useState(false)
    const [speaker, select] = useState<0 | 1 | null>(null)
    return (
        <>
            <p className="slug">Sample story · dinner</p>
            <h1 className="scene-title">The breadstick chat</h1>
            <details className="mt-3">
                <summary className="scene-link cursor-pointer">Earlier public post</summary>
                <PublicPost mark={mark} />
            </details>
            <div className="chat-stage">
                {conversation.map((turn) => (
                    <p className="bubble" key={turn.line}>
                        {editing ? (
                            <button
                                type="button"
                                className="min-h-11 min-w-11 font-bold"
                                aria-label={`Edit speaker for “${turn.line}”`}
                                onClick={() => select(turn.speaker)}
                            >
                                {badges[turn.speaker] || "○"}
                            </button>
                        ) : (
                            <b className="mr-2">{badges[turn.speaker]}</b>
                        )}
                        {turn.line}
                    </p>
                ))}
            </div>
            {editing && speaker === null && (
                <p className="mb-3">Tap a symbol next to a line to change it.</p>
            )}
            {editing && speaker !== null && (
                <fieldset>
                    <legend>Speaker badge</legend>
                    {choices.map(([badge, name]) => (
                        <Button
                            key={name}
                            tone="quiet"
                            aria-label={name}
                            aria-pressed={badges[speaker] === badge}
                            onClick={() =>
                                setBadges(speaker === 0 ? [badge, badges[1]] : [badges[0], badge])
                            }
                        >
                            {badge || name}
                        </Button>
                    ))}
                </fieldset>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => decide(badges)}>
                    {editing ? "Keep in recap" : "Keep as is"}
                </Button>
                {!editing && (
                    <Button
                        tone="quiet"
                        onClick={() => {
                            setEditing(true)
                        }}
                    >
                        Edit draft
                    </Button>
                )}
                <Button tone="bare" onClick={() => decide(undefined)}>
                    Leave out
                </Button>
            </div>
        </>
    )
}
