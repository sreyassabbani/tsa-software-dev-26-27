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
                    ? "You used the same mark both days. Sam can’t tell what it means, but knows both trips go to the same place."
                    : (signals[0] ?? "").toLowerCase() === (signals[1] ?? "").toLowerCase()
                      ? "Only the capital letters changed. Sam can still tell it’s the same mark."
                      : "The two notes don’t match, so Sam can’t tell whether both trips go to the same place."}
            </p>
            {names.length > 0 && (
                <p className="mt-2">
                    Sam can also read a place name written out: {names.join(", ")}.
                </p>
            )}
            <section className="mt-4 border-l-2 border-rule pl-3">
                <Kicker>Your friend’s private reading</Kicker>
                {days.map((day, i) => (
                    <p key={day}>
                        {day} → {result.decoded[i] ?? "doesn’t know this mark"}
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
                {previous ? "Sam reads your new notes" : "Sam read both notes"}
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
