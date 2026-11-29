import { type BallotGroup, type CheckoutRecord, checkoutRecords, tripBallots } from "./records"

const checkoutPrompt =
    "A light needs to go back to the bin it came from. At most one original record is wrong."
const tripPrompt =
    "Lake closed. The club will pick whichever of Park or Pier more students ranked higher. The group chat says, “Park was second in the original count. Let’s book it.”"

export const pickup = {
    deskCloses: "4:00 p.m.",
    busArrives: "4:10 p.m.",
    caretakerLeaves: "5:00 p.m."
} as const

export const recordSlots = [0, 1, 2] as const
export type RecordSlot = (typeof recordSlots)[number]

export const pickupRecords = [
    { label: "Pickup desk closes", time: pickup.deskCloses },
    { label: "Bus arrives", time: pickup.busArrives },
    { label: "Caretaker can hand out kits until", time: pickup.caretakerLeaves }
] as const

type Challenge = {
    readonly title: string
    readonly prompt: string
    readonly question: string
} & (
    | {
          readonly id: "checkout-copy" | "checkout-original"
          readonly kind: "checkout"
          readonly records: readonly CheckoutRecord[]
      }
    | {
          readonly id: "trip-pier" | "trip-park"
          readonly kind: "trip"
          readonly ballots: readonly BallotGroup[]
      }
    | { readonly id: "pickup"; readonly kind: "pickup" }
)

export const challenges = [
    {
        id: "checkout-copy",
        kind: "checkout",
        title: "Return the stage light",
        prompt: checkoutPrompt,
        question: "Where would you put the light?",
        records: checkoutRecords(true)
    },
    {
        id: "trip-pier",
        kind: "trip",
        title: "Book a replacement trip",
        prompt: tripPrompt,
        question: "What would you tell the club?",
        ballots: tripBallots("Pier")
    },
    {
        id: "pickup",
        kind: "pickup",
        title: "Direct the late crew",
        prompt: "The crew needs to pick up a kit after getting off the bus.",
        question: "Where would you send the crew?"
    },
    {
        id: "checkout-original",
        kind: "checkout",
        title: "Return the stage light",
        prompt: checkoutPrompt,
        question: "Where would you put the light?",
        records: checkoutRecords(false)
    },
    {
        id: "trip-park",
        kind: "trip",
        title: "Book a replacement trip",
        prompt: tripPrompt,
        question: "What would you tell the club?",
        ballots: tripBallots("Park")
    }
] as const satisfies readonly Challenge[]

export type PracticeChallenge = (typeof challenges)[number]

export function recordLabel(challenge: PracticeChallenge, slot: RecordSlot): string {
    if (challenge.kind === "pickup") return pickupRecords[slot].label
    if (challenge.kind === "checkout") return challenge.records[slot].name
    const { count, ranking } = challenge.ballots[slot]
    return `${count} students who ranked ${ranking[0]} first`
}
