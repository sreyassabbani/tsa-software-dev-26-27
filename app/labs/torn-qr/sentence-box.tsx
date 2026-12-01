import { useEffect, useId, useRef, useState } from "react"
import { type TranslateResult, translate } from "@/app/translator/client"
import type { HintReply } from "@/app/translator/hint"
import { askHint } from "@/app/translator/hint-client"
import { namesMethod } from "@/app/translator/hint-labs"
import { maxSentence } from "@/app/translator/request"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { Button } from "@/components/ui/button"
import { reading, writing } from "./script"

export function SentenceBox({
    sentence,
    label,
    submit,
    setSentence,
    onRead,
    onHand,
    hintFor
}: {
    sentence: string
    label: string
    submit: string
    setSentence: (text: string) => void
    onRead: (text: string, result: TranslateResult<"torn-qr">) => void
    onHand: () => void
    hintFor?: string
}) {
    const id = useId()
    const request = useRef<AbortController | null>(null)
    const [busy, setBusy] = useState<"read" | "hint">()
    const [hint, setHint] = useState<HintReply>()
    useEffect(() => () => request.current?.abort(), [])

    const start = (kind: "read" | "hint") => {
        request.current?.abort()
        const controller = new AbortController()
        request.current = controller
        setBusy(kind)
        return controller.signal
    }
    const text = sentence.trim()
    const exceeds = text.length > maxSentence

    return (
        <form
            className="qr-sentence grid gap-2.5"
            onSubmit={async (event) => {
                event.preventDefault()
                if (exceeds || !text || busy === "read") return
                const signal = start("read")
                const result = await translate("torn-qr", text, signal)
                if (signal.aborted) return
                setBusy(undefined)
                onRead(text, result)
            }}
        >
            <label htmlFor={id} className="font-semibold">
                {label}
            </label>
            <textarea
                id={id}
                value={sentence}
                rows={3}
                maxLength={4000}
                autoComplete="off"
                aria-invalid={exceeds || undefined}
                aria-describedby={exceeds ? `${id}-limit` : undefined}
                className="w-full min-w-0 rounded-tile border-2 border-rule bg-white p-3 text-base focus-visible:border-you"
                onChange={(event) => {
                    request.current?.abort()
                    setBusy(undefined)
                    setHint(undefined)
                    setSentence(event.target.value)
                }}
            />
            {exceeds ? (
                <p id={`${id}-limit`} aria-live="polite" className="font-semibold text-red-800">
                    {writing.tooLong(maxSentence)}
                </p>
            ) : null}
            <div className="qr-actions grid gap-2">
                <Button type="submit" disabled={exceeds || !text || busy === "read"}>
                    {submit}
                </Button>
                {hintFor !== undefined ? (
                    <Button
                        type="button"
                        tone="quiet"
                        disabled={!!busy}
                        onClick={async () => {
                            const signal = start("hint")
                            const result = await askHint("torn-qr", text || hintFor, signal)
                            if (signal.aborted) return
                            setBusy(undefined)
                            setHint(result)
                        }}
                    >
                        {reading.hint}
                    </Button>
                ) : null}
                <Button type="button" tone="quiet" onClick={onHand}>
                    {writing.hand}
                </Button>
            </div>
            {busy || hint ? (
                <div className="grid gap-2" aria-live="polite">
                    <div className="flex items-center gap-2">
                        <Snag mood={busy ? "thinking" : "reading"} />
                        <SnagBubble>
                            {busy === "read"
                                ? writing.working
                                : busy === "hint"
                                  ? reading.waitHint
                                  : hint?.kind === "hint"
                                    ? hint.hint
                                    : reading.fallback}
                        </SnagBubble>
                    </div>
                    {busy
                        ? null
                        : (["understood", "unclear"] as const).map((kind) => {
                              const parts =
                                  hint?.[kind].filter((part) => !namesMethod("torn-qr", part)) ?? []
                              return parts.length ? (
                                  <p key={kind} className="break-words text-sm">
                                      {kind === "understood" ? reading.understood : reading.unsure}{" "}
                                      {parts.map((part) => (
                                          <q key={part}>{part}</q>
                                      ))}
                                  </p>
                              ) : null
                          })}
                </div>
            ) : null}
        </form>
    )
}
