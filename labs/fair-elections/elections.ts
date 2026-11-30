/** The small elections the adversary searches and the app compares rules on. */
import { createRandom } from "../../engine/random"
import type { Election } from "./ballots"
import { BURLINGTON_FINALISTS } from "./burlington"

/** How the failure screen tells the reconstructed Burlington ballots from a small made-up set. */
export const BURLINGTON_ELECTION_NAME = "reconstructed Burlington 2009 ballots"

export type NamedElection = { readonly name: string; readonly election: Election }

type Profile = readonly (readonly [ranking: string, count: number])[]

/** "ABC" is a ballot ranking A first, then B, then C. */
export function lettered(profile: Profile): Election {
    return {
        candidates: ["A", "B", "C"],
        groups: profile.map(([ranking, count]) => ({ ranking: [...ranking], count }))
    }
}

function small(profile: Profile): NamedElection {
    const voters = profile.reduce((sum, [, count]) => sum + count, 0)
    return { name: `election with ${voters} voters`, election: lettered(profile) }
}

const orders = ["ABC", "ACB", "BAC", "BCA", "CAB", "CBA"] as const

/** Smallest first, so the first failure found is one a person can check by hand. */
const attackElections: readonly NamedElection[] = [
    small([
        ["ABC", 3],
        ["BCA", 2]
    ]),
    small([
        ["ABC", 3],
        ["BCA", 2],
        ["CBA", 2]
    ]),
    {
        name: "election with 9 voters",
        election: {
            candidates: ["Mara", "Jo", "Kit"],
            groups: [
                { ranking: ["Mara", "Jo", "Kit"], count: 4 },
                { ranking: ["Jo", "Kit", "Mara"], count: 3 },
                { ranking: ["Kit", "Jo", "Mara"], count: 2 }
            ]
        }
    },
    // The candidate most people can live with is squeezed out.
    small([
        ["ABC", 4],
        ["CBA", 3],
        ["BCA", 2]
    ]),
    // A circle: A beats B, B beats C, C beats A.
    small([
        ["ABC", 4],
        ["BCA", 4],
        ["CAB", 3]
    ]),
    { name: BURLINGTON_ELECTION_NAME, election: BURLINGTON_FINALISTS },
    ...orders.flatMap((first, i) =>
        orders.slice(i + 1).flatMap((second, j) =>
            orders.slice(i + j + 2).map((third) =>
                small([
                    [first, 4],
                    [second, 3],
                    [third, 2]
                ])
            )
        )
    ),
    // B beats both rivals one-on-one, yet removing by last places loses B.
    small([
        ["ABC", 1],
        ["BAC", 2],
        ["BCA", 3],
        ["CAB", 4],
        ["CBA", 1]
    ])
]

/** Try every existing profile, with the fewest individual ballots first. */
export const searchElections: readonly NamedElection[] = [...attackElections].sort(
    (a, b) =>
        a.election.groups.reduce((n, g) => n + g.count, 0) -
        b.election.groups.reduce((n, g) => n + g.count, 0)
)

/** Elections with ties and short ballots, which tell nearly identical rules apart. */
function varied(seed: number, howMany: number): readonly NamedElection[] {
    const random = createRandom(seed)
    return Array.from({ length: howMany }, () => {
        const candidates = ["A", "B", "C", "D"].slice(0, 3 + random.int(2))
        const groups = Array.from({ length: 2 + random.int(4) }, () => ({
            ranking: random.shuffle(candidates).slice(0, 1 + random.int(candidates.length)),
            count: 1 + random.int(4)
        }))
        const voters = groups.reduce((sum, group) => sum + group.count, 0)
        return { name: `election with ${voters} voters`, election: { candidates, groups } }
    })
}

const ties: readonly NamedElection[] = [
    small([
        ["ABC", 1],
        ["BAC", 1]
    ]),
    small([
        ["CBA", 2],
        ["BCA", 2]
    ]),
    small([
        ["ABC", 1],
        ["BCA", 1],
        ["CAB", 1]
    ])
]

/** Rules that pick the same winner in all of these are treated as the same rule. */
export const behaviorElections: readonly NamedElection[] = [
    { name: BURLINGTON_ELECTION_NAME, election: BURLINGTON_FINALISTS },
    ...ties,
    ...searchElections,
    ...varied(1883, 200)
]
