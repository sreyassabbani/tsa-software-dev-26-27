import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { Delivery } from "@/labs/secret-messages/meetup"
import { Ink } from "./stamp"

const days = ["Friday", "Saturday"] as const

function Evidence({ result }: { result: Delivery }) {
    const { signals, names, repeated } = result.intercepted
    return (
        <>
            <div className="my-4 grid grid-cols-2 gap-3">
                {days.map((day, i) => (
                    <div key={day} className="signal-slip min-w-0">
                        <p>{day}</p>
                        <strong className="break-words font-mono text-xl">
                            <Ink signal={signals[i] ?? ""} />
                        </strong>
                    </div>
                ))}
            </div>
            <p className="text-lg">
                {repeated
                    ? "Same signal twice. If your friend can read both notes with that key, you’re going back."
                    : (signals[0] ?? "").toLowerCase() === (signals[1] ?? "").toLowerCase()
                      ? "Different capitals, same spelling. Sam can still connect these notes."
                      : "No exact repeat. That clue alone can’t link these plans."}
            </p>
            {names.length > 0 && (
                <p className="mt-2">
                    I can also read a place name in plain text: {names.join(", ")}.
                </p>
            )}
            <section className="mt-4 border-l-2 border-rule pl-3">
                <Kicker>Your friend’s private reading</Kicker>
                {days.map((day, i) => (
                    <p key={day}>
                        {day} → {result.decoded[i] ?? "no matching entry"}
                    </p>
                ))}
                {!result.arrived && <p className="mt-2">Your friend couldn’t follow both plans.</p>}
            </section>
        </>
    )
}

export function Intercept({
    current,
    previous,
    onRevise,
    onHistory
}: {
    current: Delivery
    previous?: Delivery
    onRevise: () => void
    onHistory: () => void
}) {
    return (
        <Screen
            top={<LabTopBar title="Secret Messages" detail="Intercepted" />}
            dock={
                <div className="grid gap-2">
                    <Button onClick={onRevise}>Revise my plan</Button>
                    {current.arrived && (
                        <Button tone="quiet" onClick={onHistory}>
                            Open the archive
                        </Button>
                    )}
                </div>
            }
        >
            <Kicker>Intercepted · sample plans</Kicker>
            <h1 className="scene-title mt-3">
                {previous ? "Your revised notes." : "Sam saw both notes."}
            </h1>
            <Evidence result={current} />
            {previous && (
                <details className="mt-5 border-t border-rule pt-3">
                    <summary className="cursor-pointer font-semibold">Previous attempt</summary>
                    <Evidence result={previous} />
                </details>
            )}
        </Screen>
    )
}
