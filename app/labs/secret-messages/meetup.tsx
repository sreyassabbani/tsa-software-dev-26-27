import { useEffect, useRef, useState } from "react"
import {
    loadProgress,
    type MeetupScene,
    markLabCompleted,
    saveMeetupDraft
} from "@/app/lib/progress"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    type Delivery,
    deliver,
    type KeyEntry,
    type NotePair,
    readSignal
} from "@/labs/secret-messages/meetup"
import { DeliveryPreview, DeliverySteps } from "./delivery-preview"
import { Intercept } from "./intercept"
import { MeetupHistory } from "./meetup-history"
import { Ink, isStamp, StampPad } from "./stamp"

const place = "arcade"
export function Meetup() {
    const [scene, setScene] = useState<MeetupScene>("ticket")
    const [notes, setNotes] = useState<NotePair>(["", ""])
    const [key, setKey] = useState<KeyEntry[]>([])
    const [draft, setDraft] = useState("")
    const [typing, setTyping] = useState(false)
    const [editing, setEditing] = useState(false)
    const [tell, setTell] = useState(false)
    const [attempt, setAttempt] = useState<{ current: Delivery; previous?: Delivery }>()
    const hydrated = useRef(false)

    // Hydrate after mount so SSR and first client render match without hydration errors.
    useEffect(() => {
        const saved = loadProgress().meetup
        if (saved && saved.scene !== "ticket" && saved.scene !== "archive") {
            setNotes(saved.notes)
            setKey([...saved.key])
            if (saved.attempt) setAttempt({ ...saved.attempt })
            if (saved.scene === "friday") {
                const value = saved.draft ?? saved.notes[0]
                setDraft(value)
                setTyping(saved.typing ?? (Boolean(value) && !isStamp(value)))
                setEditing(saved.editing ?? true)
                setTell(saved.tell ?? false)
                setScene("friday")
            } else if (saved.scene === "saturday") {
                const value = saved.draft ?? (saved.notes[1] || saved.notes[0])
                setDraft(value)
                setTyping(saved.typing ?? (Boolean(value) && !isStamp(value)))
                setEditing(saved.editing ?? false)
                setTell(saved.tell ?? false)
                setScene("saturday")
            } else if (saved.scene === "result" && saved.attempt) {
                setScene("result")
            }
        }
        hydrated.current = true
    }, [])

    useEffect(() => {
        if (!hydrated.current) return
        if (scene === "archive") {
            markLabCompleted("secret-messages")
            return
        }
        if (scene !== "ticket") {
            saveMeetupDraft({ scene, notes, key, attempt, draft, typing, editing, tell })
        }
    }, [scene, notes, key, attempt, draft, typing, editing, tell])

    const friday = scene === "friday"
    const mark = readSignal(draft)
    const known = key.some((e) => readSignal(e.signal) === mark)
    const shared: KeyEntry[] =
        mark && (friday || tell) && !known ? [...key, { signal: mark, spot: place }] : key
    const proposedNotes: NotePair = friday ? [mark, notes[1]] : [notes[0], mark]
    const preview = deliver(shared, proposedNotes, place)
    function go(next: MeetupScene) {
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
        <Screen width="wide" top={<LabTopBar title="Secret Messages" />}>
            <div key={scene} className="parcel-grid scene-enter">
                <div className="parcel-copy">
                    {scene !== "ticket" && <DeliverySteps day={friday ? "Friday" : "Saturday"} />}
                    <p className="parcel-date">
                        {scene === "saturday" ? "Saturday · 3:10 PM" : "Friday · 3:10 PM"}{" "}
                        <span>Fictional scene</span>
                    </p>
                    <h1 className="parcel-title">
                        {scene === "ticket"
                            ? "Don’t let Sam find the party."
                            : friday
                              ? "Draw a mark that means “arcade”"
                              : "Now send the cake there too"}
                    </h1>
                    <p className="parcel-lede">
                        {scene === "ticket"
                            ? "Jules is bringing balloons. Sam can see the invite. Hide the location before you pass it on."
                            : friday
                              ? "Draw something that will mean “arcade” to Jules. You’ll show her privately."
                              : "The cake goes to the same place today. Sam will see this ticket too."}
                    </p>
                    {scene !== "ticket" && (
                        <img
                            className="delivery-route"
                            src="/images/message-exchange.png"
                            alt="You send a note to Jules; Sam can intercept the same note."
                            width="1200"
                            height="400"
                        />
                    )}
                </div>
                <div className="min-w-0">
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
                            <DeliveryPreview
                                signal={mark}
                                delivery={preview}
                                day={friday ? "Friday" : "Saturday"}
                            />
                            <Button width="full" disabled={!mark} onClick={pass}>
                                {friday
                                    ? "Tell Jules & pass Friday’s ticket"
                                    : "Pass Saturday’s ticket"}{" "}
                                <span aria-hidden="true">→</span>
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </Screen>
    )
}
