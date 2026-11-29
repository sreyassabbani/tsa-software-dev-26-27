import type { Delivery } from "@/labs/secret-messages/meetup"
import { Ink } from "./stamp"

/** Preview only the friend's reading; Sam's evidence is revealed after sending. */
export function DeliveryPreview({
    signal,
    delivery,
    day
}: {
    signal: string
    delivery: Delivery
    day: "Friday" | "Saturday"
}) {
    const destination = delivery.decoded[day === "Friday" ? 0 : 1]
    return (
        <section className="delivery-preview" aria-labelledby="delivery-heading">
            <h2 id="delivery-heading" className="section-label">
                If you send this {day}
            </h2>
            <div className="delivery-reading" aria-live="polite" aria-atomic="true">
                <div>
                    <p className="text-ink-soft text-sm">Your public note</p>
                    <p className="delivery-signal">
                        {signal ? <Ink signal={signal} /> : "No mark yet"}
                    </p>
                </div>
                <div>
                    <p className="text-ink-soft text-sm">Jules's private reading</p>
                    <p className="delivery-destination">
                        {!signal
                            ? "Waiting for your mark"
                            : (destination ?? "Doesn't know this mark")}
                    </p>
                </div>
            </div>
            <p className="mt-3 text-ink-soft text-sm">
                Sam sees the note, too. The private key stays between you and Jules.
            </p>
        </section>
    )
}

export function DeliverySteps({ day }: { day: "Friday" | "Saturday" }) {
    return (
        <ol className="delivery-steps" aria-label="Your two deliveries">
            <li aria-current={day === "Friday" ? "step" : undefined}>1. Friday</li>
            <li aria-current={day === "Saturday" ? "step" : undefined}>2. Saturday</li>
            <li>3. Compare</li>
        </ol>
    )
}
