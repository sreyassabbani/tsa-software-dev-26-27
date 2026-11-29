import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { conversation } from "@/labs/secret-messages/story"

export function ChatHook({ onOpen }: { onOpen: () => void }) {
    const [visible, setVisible] = useState(1)
    const [paused, setPaused] = useState(false)
    const [reduced, setReduced] = useState(false)
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setReduced(true)
            setVisible(5)
            return
        }
        if (paused) return
        const timer = window.setTimeout(
            () => {
                if (visible < 5) setVisible(visible + 1)
                else onOpen()
            },
            visible < 5 ? 1100 : 3000
        )

        return () => {
            window.clearTimeout(timer)
        }
    }, [visible, paused, onOpen])
    return (
        <>
            <p className="slug">Saturday night · sample chat</p>
            <h1 className="scene-title">The breadstick chat</h1>
            <div className="chat-stage">
                <strong>Weekend group</strong>
                {conversation.slice(0, visible).map((turn) => (
                    <p
                        key={turn.line}
                        className={`bubble chat-arrival ${turn.speaker ? "reply" : ""}`}
                    >
                        {turn.line}
                    </p>
                ))}
                {visible === 5 && (
                    <p className="chat-arrival mt-4 text-sm">
                        Jules messaged you privately: “Post the joke if you want. Just leave me out
                        of it.”
                    </p>
                )}
            </div>
            <Button className="mr-2" onClick={onOpen}>
                Open weekend drafts →
            </Button>
            {!reduced && (
                <Button tone="bare" onClick={() => setPaused(!paused)}>
                    {paused ? "Resume" : "Pause"}
                </Button>
            )}
        </>
    )
}
