import { firstChoices } from "../fair-elections/ballots"

export type Bin = 3 | 8
export type Destination = "Park" | "Pier"
type Trip = Destination | "Lake"
type Ranking = readonly [Trip, Trip, Trip]

export type CheckoutRecord = {
    readonly name: string
    readonly bin: Bin
    readonly source: "intake" | "case" | "lead"
    readonly origin: string
}

export function possibleBins(records: readonly CheckoutRecord[]): readonly Bin[] {
    const originals = new Map(records.map(({ source, bin }) => [source, bin]))
    return ([3, 8] as const).filter(
        (bin) => [...originals.values()].filter((recordedBin) => recordedBin !== bin).length <= 1
    )
}

export function checkoutRecords(
    copied: boolean
): readonly [CheckoutRecord, CheckoutRecord, CheckoutRecord] {
    return [
        { name: "Intake slip", bin: 3, source: "intake", origin: "Filled in at the desk" },
        copied
            ? {
                  name: "Slip on the case",
                  bin: 3,
                  source: "intake",
                  origin: "Printed from the intake slip"
              }
            : {
                  name: "Slip on the case",
                  bin: 3,
                  source: "case",
                  origin: "Filled in by the person who took the light from its bin"
              },
        {
            name: "Crew lead’s notes",
            bin: 8,
            source: "lead",
            origin: "Written by the crew lead during pickup"
        }
    ]
}

export type BallotGroup = { readonly count: number; readonly ranking: Ranking }

export function tripBallots(
    lakeVotersPrefer: Destination
): readonly [BallotGroup, BallotGroup, BallotGroup] {
    return [
        {
            count: 5,
            ranking: ["Lake", lakeVotersPrefer, lakeVotersPrefer === "Park" ? "Pier" : "Park"]
        },
        { count: 4, ranking: ["Park", "Lake", "Pier"] },
        { count: 3, ranking: ["Pier", "Park", "Lake"] }
    ]
}

export function countRemaining(
    ballots: readonly BallotGroup[]
): Readonly<Record<Destination, number>> {
    const tally = firstChoices({ candidates: ["Park", "Pier"], groups: ballots })
    return { Park: tally.get("Park") ?? 0, Pier: tally.get("Pier") ?? 0 }
}
