import { type LearnerRecord, questionStatus } from "@/app/lib/learner-record"
import type { TrackStep } from "@/labs/pathways/tracks"

const columns = [50, 73, 50, 27] as const

export type MapQuestion = Pick<TrackStep, "id" | "title" | "situation" | "lab">

export function mapState(steps: readonly MapQuestion[], record: LearnerRecord) {
    const statuses = steps.map(({ lab }) =>
        lab.kind === "live" ? questionStatus(record, lab.route.split("/").at(-1) ?? "") : "soon"
    )
    const next = statuses.findIndex((status) => status === "new" || status === "in progress")
    const lastDone = statuses.lastIndexOf("done")

    return {
        done: statuses.filter((status) => status === "done").length,
        reached: Math.max(next, lastDone),
        tiles: steps.map((step, index) => ({
            step,
            x: columns[index % columns.length] ?? columns[0],
            status: statuses[index] ?? "soon",
            next: index === next,
            capstone: index === steps.length - 1
        }))
    }
}

export type MapTile = ReturnType<typeof mapState>["tiles"][number]
