import { Upload } from "lucide-react"
import { useRef, useState } from "react"
import type { ClassroomSubmission } from "@/app/lib/classroom-comparison"
import { classroomFileLimit, importClassroomRecord } from "@/app/lib/classroom-record"
import { ClassroomComparison } from "./classroom-comparison"

const fileBatchLimit = 24

async function readFile(file: File) {
    if (file.size > classroomFileLimit) return undefined
    try {
        return importClassroomRecord(await file.text())
    } catch {
        return undefined
    }
}

export function ClassroomReview() {
    const [submissions, setSubmissions] = useState<readonly ClassroomSubmission[]>([])
    const [busy, setBusy] = useState(false)
    const [status, setStatus] = useState("")
    const nextNumber = useRef(1)

    async function importFiles(files: readonly File[]) {
        setBusy(true)
        try {
            const queue = files.slice(0, fileBatchLimit - submissions.length)
            const results = await Promise.all(queue.map(readFile))
            const accepted = results.flatMap((rows) =>
                rows ? [{ number: nextNumber.current++, rows }] : []
            )
            setSubmissions((current) => [...current, ...accepted])
            const rejected = queue.length - accepted.length
            const skipped = files.length - queue.length
            setStatus(
                [
                    `${accepted.length} ${accepted.length === 1 ? "record" : "records"} added.`,
                    rejected > 0
                        ? `${rejected} ${rejected === 1 ? "file" : "files"} could not be read as Reframe records.`
                        : "",
                    skipped > 0 ? `${skipped} files exceeded the review limit.` : ""
                ]
                    .filter(Boolean)
                    .join(" ")
            )
        } finally {
            setBusy(false)
        }
    }

    return (
        <section className="mt-6 border-rule border-t pt-4" aria-labelledby="classroom-review">
            <h2 id="classroom-review" className="editorial-sub">
                Compare student reasoning
            </h2>
            <p className="mt-2 max-w-prose text-sm text-ink-soft">
                Review up to {fileBatchLimit} records at once. Files stay in this browser view until
                you leave it.
            </p>
            <label className="mt-4 grid max-w-lg gap-2 font-semibold">
                <span className="flex items-center gap-2">
                    <Upload className="size-5 text-accent" aria-hidden="true" /> Add learning
                    records
                </span>
                <input
                    type="file"
                    accept=".json,application/json"
                    multiple
                    disabled={busy}
                    className="field font-normal"
                    onChange={(event) => {
                        const files = Array.from(event.currentTarget.files ?? [])
                        event.currentTarget.value = ""
                        if (files.length > 0) void importFiles(files)
                    }}
                />
            </label>
            <output className="mt-2 block text-sm">{busy ? "Reading files…" : status}</output>
            <ClassroomComparison
                submissions={submissions}
                onRemove={(number) =>
                    setSubmissions((current) => current.filter((item) => item.number !== number))
                }
            />
        </section>
    )
}
