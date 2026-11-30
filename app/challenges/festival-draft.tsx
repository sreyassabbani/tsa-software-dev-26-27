import { FileText, Ticket } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    type FestivalDecision,
    festivalProgram,
    festivalReasonLimit,
    originalSlips,
    validFestivalCode
} from "@/labs/mixed-challenges/festival"

export function FestivalDraft({
    onSubmit,
    programCode
}: {
    onSubmit: (decision: FestivalDecision) => void
    programCode: string
}) {
    const [entries, setEntries] = useState<FestivalDecision["entries"]>([
        { code: originalSlips[0], sendPrivately: false },
        { code: originalSlips[1], sendPrivately: false }
    ])
    const [reason, setReason] = useState("")
    const ready = entries.every(({ code }) => validFestivalCode(code)) && Boolean(reason.trim())

    function update(index: 0 | 1, entry: FestivalDecision["entries"][number]) {
        setEntries((current) => (index === 0 ? [entry, current[1]] : [current[0], entry]))
    }

    return (
        <>
            <p className="my-4 max-w-prose">
                Finalists find out they advanced by checking their slip number against the public
                shortlist. Their names must stay private until judging closes.
            </p>
            <div className="grid items-start gap-6 md:grid-cols-2">
                <div className="grid gap-3">
                    <section className="sheet" aria-labelledby="festival-program">
                        <h2 id="festival-program" className="flex items-center gap-2 font-semibold">
                            <FileText aria-hidden="true" className="size-5 text-ink-soft" />
                            Last week’s public program
                        </h2>
                        <p className="mt-2 flex items-baseline gap-3 border-rule border-t pt-2">
                            <span className="font-semibold">{festivalProgram.name}</span>
                            <span className="ml-auto font-mono">{programCode}</span>
                        </p>
                    </section>
                    <section className="sheet" aria-labelledby="festival-slips">
                        <h2 id="festival-slips" className="flex items-center gap-2 font-semibold">
                            <Ticket aria-hidden="true" className="size-5 text-ink-soft" />
                            The slips finalists already have
                        </h2>
                        <ul className="mt-3 flex gap-2">
                            {originalSlips.map((code) => (
                                <li
                                    key={code}
                                    className="rounded border border-dashed border-rule bg-paper px-3 py-2 font-mono"
                                >
                                    {code}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
                <form
                    className="grid gap-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        if (ready) onSubmit({ entries, reason: reason.trim() })
                    }}
                >
                    <fieldset className="grid gap-3">
                        <legend className="mb-2 font-semibold">Your public shortlist</legend>
                        <p className="text-sm text-ink-soft">
                            Edit a code or leave it blank to omit that entry. Codes use P followed
                            by two digits.
                        </p>
                        {([0, 1] as const).map((index) => {
                            const entry = entries[index]
                            const slip = originalSlips[index]
                            return (
                                <div key={slip} className="sheet grid gap-2">
                                    <label className="grid grid-cols-[1fr_5.5rem] items-center gap-2 font-semibold">
                                        Public code for {slip}
                                        <input
                                            className="field font-mono"
                                            autoComplete="off"
                                            maxLength={3}
                                            pattern="P[0-9]{2}"
                                            value={entry.code}
                                            onChange={(event) => {
                                                const code = event.target.value.toUpperCase()
                                                update(index, {
                                                    code,
                                                    sendPrivately:
                                                        Boolean(code) && entry.sendPrivately
                                                })
                                            }}
                                        />
                                    </label>
                                    <label className="flex min-h-11 items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={entry.sendPrivately}
                                            disabled={!entry.code}
                                            onChange={(event) =>
                                                update(index, {
                                                    ...entry,
                                                    sendPrivately: event.target.checked
                                                })
                                            }
                                        />
                                        Send this code privately to {slip}
                                    </label>
                                </div>
                            )
                        })}
                    </fieldset>
                    <label className="grid gap-2 font-semibold">
                        What made you decide?
                        <textarea
                            className="field font-normal"
                            maxLength={festivalReasonLimit}
                            placeholder="One sentence is enough."
                            rows={2}
                            required
                            value={reason}
                            onChange={(event) => setReason(event.target.value)}
                        />
                    </label>
                    <Button type="submit" width="full" disabled={!ready}>
                        Continue
                    </Button>
                </form>
            </div>
        </>
    )
}
