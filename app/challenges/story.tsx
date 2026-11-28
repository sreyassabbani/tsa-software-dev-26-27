import { Link } from "@tanstack/react-router"
import { useState } from "react"
import { Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type Badges, readStory } from "@/labs/secret-messages/story"
import { ChatHook } from "./chat-hook"
import { Dinner, PublicPost } from "./dinner"
import { Gig, landingFrame, SkateClip } from "./phone"

type Page = "chat" | "drafts" | "dinner" | "clip" | "gig" | "shared" | "decision"
export function Weekend({ start = "chat" }: { start?: Page }) {
    const [page, setPage] = useState<Page>(start)
    const [badges, setBadges] = useState<Badges>(["✿", "☄"])
    const [entrance, setEntrance] = useState("Main entrance")
    const [end, setEnd] = useState(8)
    const [mark, setMark] = useState("☄")
    const [included, setIncluded] = useState({ clip: true, dinner: true, gig: true })
    const [reason, setReason] = useState("")
    const [receipt, setReceipt] = useState<{ action: string; reason: string }>()
    const changed = badges[0] !== "✿" || badges[1] !== "☄"
    const reader = readStory(badges, mark)
    const originalLinks = reader.linkedLines.length > 0
    function open(next: Page) {
        setPage(next)
        window.scrollTo(0, 0)
    }
    return (
        <Screen
            className="weekend"
            top={
                <Link to="/" className="scene-link">
                    ← Home
                </Link>
            }
        >
            <div key={page} className="scene-enter">
                {page === "chat" ? (
                    <ChatHook
                        onOpen={() => {
                            setMark(
                                (crypto.getRandomValues(new Uint8Array(1))[0] ?? 0) % 2 ? "☄" : "♞"
                            )
                            open("drafts")
                        }}
                    />
                ) : page === "drafts" ? (
                    <>
                        <p className="slug">Sunday · sample story</p>
                        <h1 className="scene-title">The weekend recap.</h1>
                        <p className="scene-line">
                            Jules: “I drew these for the recap. Keep the originals wherever you can.
                            Just keep my name out of the dinner joke.”
                        </p>
                        <details className="my-3">
                            <summary className="scene-link cursor-pointer">
                                Already on your story
                            </summary>
                            <PublicPost mark={mark} />
                        </details>
                        {(
                            [
                                ["clip", "The skate clip", "film"],
                                ["dinner", "Dinner for one", "chat"],
                                ["gig", "Tonight’s gig", "flyer"]
                            ] as const
                        ).map(([id, title, type]) => (
                            <button
                                key={id}
                                type="button"
                                className="draft-row"
                                onClick={() => open(id)}
                            >
                                <span className={`draft-icon ${id}`} aria-hidden="true">
                                    {id === "clip" ? "▶" : id === "dinner" ? "“" : "♪"}
                                </span>
                                <strong>{title}</strong>
                                <small>{included[id] ? type : "left out"} ↗</small>
                            </button>
                        ))}
                        <Button
                            className="mt-6"
                            disabled={!Object.values(included).some(Boolean)}
                            onClick={() => open(receipt ? "shared" : "decision")}
                        >
                            Share sample recap
                        </Button>
                    </>
                ) : page === "decision" ? (
                    <>
                        <p className="slug">Before you share</p>
                        <h1 className="scene-title">Your call.</h1>
                        <label className="mt-6 block">
                            What guided your choice about the chat?
                            <textarea
                                className="mt-2 block w-full rounded-tile border border-rule p-3"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="A detail you noticed (optional)"
                            />
                        </label>
                        <Button
                            className="mt-4"
                            onClick={() => {
                                setReceipt({
                                    action: !included.dinner
                                        ? "Left it out"
                                        : changed
                                          ? "Published an edit"
                                          : "Published the original",
                                    reason: reason.trim()
                                })
                                open("shared")
                            }}
                        >
                            See viewer replies
                        </Button>
                    </>
                ) : page === "shared" ? (
                    <>
                        <p className="slug">Viewer replies · simulation</p>
                        <h1 className="scene-title">Once it’s out.</h1>
                        <div className="chat-stage">
                            {included.dinner && (
                                <p className="bubble">
                                    {reader.linkedLines.length
                                        ? `“${reader.linkedLines[0]?.line}” That looks like Jules. Same ${mark} as the earlier post.`
                                        : "I can’t match either speaker to the earlier post."}
                                </p>
                            )}
                            {included.dinner && !reader.speakersDistinct && (
                                <p className="bubble">
                                    Wait, who said what? Both speakers look the same.
                                </p>
                            )}
                            {included.dinner && changed && !originalLinks && (
                                <p className="bubble reply">
                                    Jules: “I wanted my drawings in there. The original didn’t match
                                    anything on my public post.”
                                </p>
                            )}
                            {included.dinner && !changed && !originalLinks && (
                                <p className="bubble reply">Jules: “My original made it in!”</p>
                            )}
                            {included.gig && (
                                <p className="bubble">
                                    {entrance === "Side entrance"
                                        ? "Found the side door. I’m in!"
                                        : "Main door’s locked. Where do I go?"}
                                </p>
                            )}
                            {included.clip && (
                                <p className="bubble">
                                    {end < landingFrame
                                        ? "Did the board land? The clip cuts out."
                                        : end > landingFrame
                                          ? "Got the landing. And a shot of the pavement."
                                          : "That cut ends right on the landing."}
                                </p>
                            )}
                        </div>
                        {!included.dinner && (
                            <p className="my-3">
                                The dinner chat stayed private. The joke stayed out too.
                            </p>
                        )}
                        {receipt && (
                            <details>
                                <summary className="scene-link">Your first decision</summary>
                                <p>
                                    {receipt.action} · {receipt.reason || "No reason recorded."}
                                </p>
                            </details>
                        )}
                        <Button onClick={() => open("drafts")}>Reopen drafts</Button>
                        <Button
                            tone="bare"
                            onClick={() => {
                                setMark(mark === "☄" ? "♞" : "☄")
                                setBadges(["✿", "☄"])
                                setIncluded({ clip: true, gig: true, dinner: true })
                                setEntrance("Main entrance")
                                setEnd(8)
                                setReceipt(undefined)
                                setReason("")
                                open("drafts")
                            }}
                        >
                            Try another edition
                        </Button>
                    </>
                ) : (
                    <>
                        <button type="button" className="scene-link" onClick={() => open("drafts")}>
                            ← Weekend drafts
                        </button>
                        {page === "clip" ? (
                            <SkateClip end={end} setEnd={setEnd} />
                        ) : page === "gig" ? (
                            <Gig entrance={entrance} setEntrance={setEntrance} />
                        ) : (
                            <Dinner
                                mark={mark}
                                badges={badges}
                                decide={(next) => {
                                    if (next) setBadges(next)
                                    setIncluded((prev) => ({ ...prev, dinner: !!next }))
                                    open("drafts")
                                }}
                            />
                        )}
                        {(page === "clip" || page === "gig") && (
                            <div className="mt-6 flex gap-2">
                                <Button
                                    onClick={() => {
                                        setIncluded((prev) => ({ ...prev, [page]: true }))
                                        open("drafts")
                                    }}
                                >
                                    Keep in recap
                                </Button>
                                <Button
                                    tone="bare"
                                    onClick={() => {
                                        setIncluded((prev) => ({ ...prev, [page]: false }))
                                        open("drafts")
                                    }}
                                >
                                    Leave out
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </Screen>
    )
}
