import { useState } from "react"
import { deliver } from "@/labs/secret-messages/meetup"

/** A disposable demonstration; the actual invention starts with a blank key. */
export function MeetupSample() {
    const [signal, setSignal] = useState("blue ticket")
    const result = deliver([{ signal: "blue ticket", spot: "arcade" }], [signal, signal], "arcade")

    return (
        <div className="meetup-sample">
            <img
                className="meetup-diagram"
                src="/images/message-exchange.png"
                alt="A note travels from you to your friend. An interceptor can see the same note."
                width="1200"
                height="400"
            />
            <label className="sample-label" htmlFor="sample-signal">
                Sample private key: blue ticket means arcade
            </label>
            <div className="sample-controls">
                <select
                    id="sample-signal"
                    value={signal}
                    onChange={(event) => setSignal(event.target.value)}
                >
                    <option value="blue ticket">Send blue ticket</option>
                    <option value="red ticket">Send red ticket</option>
                </select>
                <output aria-live="polite">
                    {result.arrived ? "Friend reads: arcade" : "Friend has no key for this"}
                </output>
            </div>
            <p className="sample-caption">
                The interceptor sees the note, too. What could they work out?
            </p>
        </div>
    )
}
