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
    },
    {
        id: "apartment-offers",
        stage: "door-only",
        door: {
            place: "Apartment hunting",
            problem: "Four apartments to see. Each offer expires before your next viewing."
        },
        lab: { kind: "planned", issue: 37 },
        idea: "Secretary problem",
        ideaSource: {
            label: "D. V. Lindley, Dynamic Programming and Decision Theory (1961), pp. 47–49",
            url: "https://changyaochen.github.io/assets/pdfs/lindley-dp.pdf",
            checked: "read"
        }
    },
    {
        id: "room-temperature",
        stage: "door-only",
        door: {
            place: "Keeping warm",
            problem: "Can you warm a room to 70°F without making it too hot?"
        },
        lab: { kind: "planned", issue: 38 },
        idea: "Proportional-plus-rate control",
        ideaSource: {
            label: "Nicolai Minorsky, Automatic Steering Device, U.S. Patent 1,436,280 (1922)",
            url: "https://patents.google.com/patent/US1436280A/en",
            checked: "read"
        }
    },
    {
        id: "treatment-comparison",
        stage: "door-only",
        door: {
            place: "New treatments",
            problem: "People felt better after a new treatment. How would you tell if it helped?"
        },
        lab: { kind: "planned", issue: 39 },
        idea: "Restricted randomization",
        ideaSource: {
            label: "R. A. Fisher, Statistical Methods for Research Workers (1925), example 45",
            url: "https://www.yorku.ca/pclassic/Fisher/Methods/chap8.htm",
            checked: "read"
        }
    },
    {
        id: "sample-testing",
        stage: "door-only",
        door: {
            place: "Lab tests",
            problem:
                "A lab has 100 samples. Can it find every flagged one with fewer than 100 tests?"
        },
        lab: { kind: "planned", issue: 40 },
        idea: "Dorfman group testing",
        ideaSource: {
            label: "Robert Dorfman, The Detection of Defective Members of Large Populations (1943)",
            url: "https://jhanley.biostat.mcgill.ca/bios601/Likelihood/Dorfman1943PooledTests.pdf",
            checked: "read"
        }
    }
]
