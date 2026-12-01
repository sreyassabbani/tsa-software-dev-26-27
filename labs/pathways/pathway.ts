/**
 * A pathway starts from something a person already does (cooking, music, sports),
 * leads into one lab where they invent a method, then branches to other places where
 * that same method works. The home page shows the doors; a lab's ending shows the
 * branches. Pathways are hand-written content: no model writes or picks one.
 */

/** A primary source. `checked` says whether a person read the claim in it. */
export type Source = {
    readonly label: string
    readonly url: string
    readonly checked: "read" | "needs-human"
}

/** What the learner sees first: an everyday place and a problem from it. */
export type Door = {
    /** "Cooking". One or two plain words. */
    readonly place: string
    /** "Six dishes, one oven, and everyone eats at 6." Names no method. */
    readonly problem: string
}

/** Another place the same method works. Shown after the reveal, never before. */
export type Branch = {
    readonly place: string
    readonly problem: string
    /** For reviewers, not the screen: why the learner's own method solves this one too. */
    readonly sameMethod: string
    readonly source: Source
}

export type PathwayLab =
    | { readonly kind: "built"; readonly route: string }
    | { readonly kind: "planned"; readonly issue: number }

export type Pathway = {
    readonly id: string
    readonly door: Door
    readonly lab: PathwayLab
    /** The method's name. It may appear only in the reveal, so it must not be in the door. */
    readonly idea: string
    readonly ideaSource: Source
} & (
    | { readonly stage: "door-only" }
    | { readonly stage: "complete"; readonly branches: readonly Branch[] }
)

export type PathwayProblem =
    | "empty-text"
    | "door-too-long"
    | "door-names-the-idea"
    | "too-few-branches"
    | "bad-url"
    | "bad-route"

export const minBranches = 2
export const maxProblemLength = 90

/** Returns the reasons a pathway can't ship, or none. */
export function checkPathway(pathway: Pathway): readonly PathwayProblem[] {
    const problems = new Set<PathwayProblem>()
    const texts = [pathway.id, pathway.door.place, pathway.door.problem, pathway.idea]
    const sources = [pathway.ideaSource]

    if (pathway.stage === "complete") {
        if (pathway.branches.length < minBranches) problems.add("too-few-branches")
        for (const branch of pathway.branches) {
            texts.push(branch.place, branch.problem, branch.sameMethod)
            sources.push(branch.source)
        }
    }
    if (texts.some((text) => text.trim() === "")) problems.add("empty-text")
    if (pathway.door.problem.length > maxProblemLength) problems.add("door-too-long")
    if (namesIdea(`${pathway.door.place} ${pathway.door.problem}`, pathway.idea)) {
        problems.add("door-names-the-idea")
    }
    if (sources.some((source) => !source.url.startsWith("https://"))) problems.add("bad-url")
    if (pathway.lab.kind === "built" && !pathway.lab.route.startsWith("/labs/")) {
        problems.add("bad-route")
    }
    return [...problems]
}

/** Any word of four or more letters from the idea's name counts as naming it. */
export function namesIdea(text: string, idea: string): boolean {
    const lower = text.toLowerCase()
    return idea
        .toLowerCase()
        .split(/[^a-z]+/)
        .filter((word) => word.length >= 4)
        .some((word) => lower.includes(word))
}
