import { Link } from "@tanstack/react-router"
import { useState } from "react"
import {
    type Delivery,
    deliver,
    type KeyEntry,
    type NotePair,
    readSignal
} from "@/labs/secret-messages/meetup"
import { Intercept } from "./intercept"
import { MeetupHistory } from "./meetup-history"
import { Ink, isStamp, StampPad } from "./stamp"

type Scene = "ticket" | "friday" | "saturday" | "result" | "archive"
const place = "arcade"
export function Meetup() {
    const [scene, setScene] = useState<Scene>("ticket")
    const [notes, setNotes] = useState<NotePair>(["", ""])
    const [key, setKey] = useState<KeyEntry[]>([])
    const [draft, setDraft] = useState("")
    const [typing, setTyping] = useState(false)
    const [editing, setEditing] = useState(false)
    const [tell, setTell] = useState(false)
    const [attempt, setAttempt] = useState<{ current: Delivery; previous?: Delivery }>()
    const friday = scene === "friday"
    const mark = readSignal(draft)
    const known = key.some((e) => e.signal === mark)
    function go(next: Scene) {
        setScene(next)
        window.scrollTo(0, 0)
    }
    function startDay(next: "friday" | "saturday", value: string, edit: boolean) {
        setDraft(value)
        setTyping(Boolean(value) && !isStamp(value))
        setEditing(edit)
        setTell(false)
        go(next)
    }
    function pass() {
        const informed = friday || tell
        const shared: KeyEntry[] =
            informed && !known ? [...key, { signal: mark, spot: place }] : key
        setKey(shared)
        if (friday) {
            setNotes([mark, notes[1]])
            startDay("saturday", notes[1] || mark, false)
            return
        }
        const pair: NotePair = [notes[0], mark]
        setNotes(pair)
        setAttempt({ current: deliver(shared, pair, place), previous: attempt?.current })
        go("result")
    }
    if (scene === "archive") return <MeetupHistory notes={notes} spot={place} />
    if (scene === "result" && attempt)
        return (
            <Intercept
                {...attempt}
                onRevise={() => startDay("saturday", notes[1], true)}
                onHistory={() => go("archive")}
            />
        )
    return (
        <main className="parcel">
            <div className="parcel-wrap">
                <header className="parcel-head">
                    <Link to="/">← Reframe</Link>
                    <span>Secret Messages</span>
                </header>
                <div key={scene} className="scene-enter">
                    <p className="parcel-date">
                        {scene === "saturday" ? "Saturday · 3:10 PM" : "Friday · 3:10 PM"}{" "}
                        <span>Fictional scene</span>
                    </p>
                    <h1 className="parcel-title">
                        {scene === "ticket"
                            ? "Don’t let Sam find the party."
                            : friday
                              ? "Make your mark."
                              : "One more delivery."}
                    </h1>
                    <p className="parcel-lede">
                        {scene === "ticket"
                            ? "Jules is bringing balloons. Sam can see the invite. Hide the location before you pass it on."
                            : friday
                              ? "Draw something that will mean “arcade” to Jules. You’ll show her privately."
                              : "The cake goes to the same place today. Sam will see this ticket too."}
                    </p>
                    <article
                        className="party-ticket"
                        aria-label={scene === "saturday" ? "Saturday ticket" : "Friday ticket"}
                    >
                        <div className="ticket-upper">
                            <span>ADMIT ONE</span>
                            <span>{scene === "saturday" ? "SAT" : "FRI"} / 04 PM</span>
                        </div>
                        {scene === "ticket" && (
                            <div className="ticket-art" aria-hidden="true">
                                <div className="cabinet">
                                    <i />
                                    <b />
                                    <em />
                                </div>
                                <div className="cabinet second">
                                    <i />
                                    <b />
                                    <em />
                                </div>
                                <div className="cabinet third">
                                    <i />
                                    <b />
                                    <em />
                                </div>
                            </div>
                        )}
                        <div className="ticket-body">
                            <p className="ticket-label">Delivery for Jules</p>
                            <p className="ticket-script">
                                {scene === "saturday"
                                    ? "Bring the cake to"
                                    : "Bring the balloons to"}
                            </p>
                            {scene === "ticket" ? (
                                <button
                                    type="button"
                                    className="venue"
                                    onClick={() => startDay("friday", "", true)}
                                >
                                    <strong>The Arcade</strong>
                                    <span>Hide this location ↗</span>
                                </button>
                            ) : editing ? (
                                <>
                                    <div className="mark-field">
                                        {typing ? (
                                            <input
                                                className="alias"
                                                aria-label="Your secret word"
                                                placeholder="Your secret word"
                                                maxLength={32}
                                                value={draft}
                                                onChange={(e) => setDraft(e.target.value)}
                                            />
                                        ) : (
                                            <StampPad value={draft} onChange={setDraft} />
                                        )}
                                    </div>
                                    <div className="ticket-tools">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setTyping(!typing)
                                                setDraft("")
                                            }}
                                        >
                                            {typing ? "Draw instead" : "Use a word instead"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDraft("")}
                                            disabled={!draft}
                                        >
                                            Clear
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <button
                                    type="button"
                                    className="venue"
                                    onClick={() => setEditing(true)}
                                >
                                    <strong>
                                        <Ink signal={mark} />
                                    </strong>
                                    <span>Change the mark ↗</span>
                                </button>
                            )}
                        </div>
                        <div className="ticket-tear">
                            <span>Jules’s copy</span>
                            <i aria-hidden="true" />
                        </div>
                    </article>
                    {scene !== "ticket" && (
                        <div className="parcel-send">
                            {!friday && !known && mark && (
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={tell}
                                        onChange={(e) => setTell(e.target.checked)}
                                    />{" "}
                                    Tell Jules what this new mark means
                                </label>
                            )}
                            <button
                                type="button"
                                className="pass-ticket"
                                disabled={!mark}
                                onClick={pass}
                            >
                                {friday
                                    ? "Tell Jules & pass Friday’s ticket"
                                    : "Pass Saturday’s ticket"}{" "}
                                →
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}
