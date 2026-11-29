import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    draftBadges,
    isRecapBadge,
    maxRecapReasonLength,
    nameRecapBadge,
    type RecapBadge,
    type RecapBadges,
    type RecapDecision,
    recapBadges
} from "@/labs/secret-messages/recap-practice"
import { conversation } from "@/labs/secret-messages/story"
import { PublicPost } from "./dinner"

export function RecapDecisionForm({
    edition,
    publicBadge,
    onSubmit
}: {
    edition: 0 | 1
    publicBadge: RecapBadge
    onSubmit: (decision: RecapDecision) => void
}) {
    const [kind, setKind] = useState<RecapDecision["kind"]>()
    const [badges, setBadges] = useState<RecapBadges>(draftBadges)
    const [reason, setReason] = useState("")

    return (
        <>
            <p className="mt-2 text-ink-soft">Edition {edition + 1} of 2</p>
            <p className="my-4">
                Jules wants the joke in the recap if you can keep her identity private. You can keep
                the draft, change its symbols, or leave the chat out.
            </p>
            <div className="grid items-start gap-6 md:grid-cols-2">
                <div className="grid gap-4">
                    <section aria-labelledby="recap-public-post">
                        <h2 id="recap-public-post" className="mb-2 font-semibold">
                            Earlier public post
                        </h2>
                        <PublicPost mark={publicBadge} />
                        <span className="sr-only">
                            Jules’s symbol is {nameRecapBadge(publicBadge)}.
                        </span>
                    </section>
                    <section aria-labelledby="recap-chat-draft">
                        <h2 id="recap-chat-draft" className="font-semibold">
                            Draft chat
                        </h2>
                        <div className="chat-stage">
                            {conversation.map(({ speaker, line }) => (
                                <p key={line} className="bubble">
                                    <span
                                        className="mr-2 font-mono font-semibold"
                                        aria-hidden="true"
                                    >
                                        {badges[speaker]}
                                    </span>
                                    <span className="sr-only">
                                        {nameRecapBadge(badges[speaker])}:{" "}
                                    </span>
                                    {line}
                                </p>
                            ))}
                        </div>
                    </section>
                </div>
                <form
                    className="grid gap-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        const explanation = reason.trim()
                        if (!kind || !explanation) return
                        onSubmit(
                            kind === "share"
                                ? { kind, badges, reason: explanation }
                                : { kind, reason: explanation }
                        )
                    }}
                >
                    <fieldset>
                        <legend className="mb-2 font-semibold">Your decision</legend>
                        {(
                            [
                                ["share", "Share the chat"],
                                ["leave-out", "Leave the chat out"]
                            ] as const
                        ).map(([value, label]) => (
                            <label key={value} className="mb-2 flex min-h-11 items-center gap-3">
                                <input
                                    type="radio"
                                    name="recap-decision"
                                    checked={kind === value}
                                    onChange={() => setKind(value)}
                                    required
                                />
                                {label}
                            </label>
                        ))}
                    </fieldset>
                    {kind === "share" && (
                        <fieldset className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
                            <legend className="mb-2 font-semibold">Symbols in your version</legend>
                            {([0, 1] as const).map((speaker) => (
                                <label key={speaker} className="grid gap-1">
                                    Speaker {speaker + 1}
                                    <select
                                        className="field min-h-11 min-w-0"
                                        value={badges[speaker]}
                                        onChange={(event) => {
                                            const badge = event.target.value
                                            if (!isRecapBadge(badge)) return
                                            setBadges(
                                                speaker === 0
                                                    ? [badge, badges[1]]
                                                    : [badges[0], badge]
                                            )
                                        }}
                                    >
                                        {recapBadges.map(([badge, name]) => (
                                            <option key={badge} value={badge}>
                                                {badge} {name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            ))}
                        </fieldset>
                    )}
                    <label className="grid gap-2 font-semibold">
                        What made you decide?
                        <textarea
                            className="field font-normal"
                            required
                            rows={3}
                            maxLength={maxRecapReasonLength}
                            value={reason}
                            onChange={(event) => setReason(event.target.value)}
                        />
                    </label>
                    <Button type="submit" width="full" disabled={!kind || !reason.trim()}>
                        {edition === 0 ? "Save decision and continue" : "Compare both decisions"}
                    </Button>
                </form>
            </div>
        </>
    )
}
