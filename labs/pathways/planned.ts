import type { Pathway } from "./pathway"

/** Doors into labs not built yet, each tied to its build issue. Owned by the curriculum work. */
export const planned: readonly Pathway[] = [
    {
        id: "clap-patterns",
        stage: "door-only",
        door: {
            place: "Music",
            problem: "Three claps, eight beats. Where do they go so they sound evenly spread?"
        },
        lab: { kind: "planned", issue: 30 },
        idea: "Euclidean rhythms",
        ideaSource: {
            label: "Godfried Toussaint, The Euclidean Algorithm Generates Traditional Musical Rhythms (2005)",
            url: "https://archive.bridgesmathart.org/2005/bridges2005-47.pdf",
            checked: "read"
        }
    },
    {
        id: "dinner-timing",
        stage: "door-only",
        door: {
            place: "Cooking",
            problem: "Six dishes, one oven, and everyone eats at 6."
        },
        lab: { kind: "planned", issue: 31 },
        idea: "Critical-path timing",
        ideaSource: {
            label: "James E. Kelley Jr. and Morgan R. Walker, Critical-Path Planning and Scheduling (1959)",
            url: "https://mosaicprojects.com.au/PDF/PM-History_Critical_Path_Planning_%26_Scheduling_Kelley_and_Walker_1959.pdf",
            checked: "read"
        }
    },
    {
        id: "club-meetings",
        stage: "door-only",
        door: {
            place: "Clubs",
            problem: "Four clubs need to meet. Some people belong to more than one."
        },
        lab: { kind: "planned", issue: 32 },
        idea: "Graph coloring",
        ideaSource: {
            label: "Daniel Brélaz, New Methods to Color the Vertices of a Graph (1979)",
            url: "https://cse.unl.edu/~choueiry/Documents/brelaz.pdf",
            checked: "read"
        }
    }
]
