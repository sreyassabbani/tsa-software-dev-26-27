import { type LearnerRecord, questionStatus } from "@/app/lib/learner-record"
import type { TrackStep } from "@/labs/pathways/tracks"

export type MapQuestion = Pick<TrackStep, "id" | "title" | "situation" | "lab">

export function mapState(steps: readonly MapQuestion[], record: LearnerRecord) {
    const tiles = steps.map((step) => ({
        step,
        status:
            step.lab.kind === "live"
                ? questionStatus(record, step.lab.route.slice("/labs/".length))
                : ("soon" as const)
    }))
    const next = tiles.find(({ status }) => status === "new" || status === "in progress")

    return {
        done: tiles.filter(({ status }) => status === "done").length,
        featured: next ?? tiles.findLast(({ status }) => status === "done") ?? tiles[0],
        tiles
    }
}

export type MapTile = ReturnType<typeof mapState>["tiles"][number]
