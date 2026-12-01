import { branches } from "./branches"
import { built } from "./built"
import type { Pathway } from "./pathway"
import { planned } from "./planned"

export * from "./pathway"

/** A built door becomes complete once its branches are written. */
function withBranches(pathway: Pathway): Pathway {
    const found = branches[pathway.id]
    return found ? { ...pathway, stage: "complete", branches: found } : pathway
}

export const pathways: readonly Pathway[] = [...built.map(withBranches), ...planned]
export * from "./tracks"
