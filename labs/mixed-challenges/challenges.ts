/**
 * Cross-lab tool-choosing challenges with no lab named.
 * Targets inert knowledge: learners must recognize which invention fits a new
 * situation — and when none of the four tools fits.
 */

export type ToolChoice =
    | "secret-messages"
    | "torn-qr"
    | "shorter-messages"
    | "fair-elections"
    | "none"

export type ToolOption = {
    readonly id: ToolChoice
    readonly label: string
    readonly hint: string
}

export const TOOL_OPTIONS: readonly ToolOption[] = [
    {
        id: "secret-messages",
        label: "Cipher / one-time pad",
        hint: "Hide text from an eavesdropper"
    },
    {
        id: "torn-qr",
        label: "Overlapping check bits",
        hint: "Spot and fix a flipped bit"
    },
    {
        id: "shorter-messages",
        label: "Prefix-free binary tree",
        hint: "Shrink frequent symbols with no pauses"
    },
    {
        id: "fair-elections",
        label: "Head-to-head voting rule",
        hint: "Pick one winner from ranked ballots"
    },
    {
        id: "none",
        label: "None of these fit",
        hint: "This problem needs a different idea"
    }
]

export type MixedChallenge = {
    readonly id: string
    readonly title: string
    readonly scenario: string
    readonly correct: ToolChoice
    readonly whyRight: string
    readonly whyOtherFails: string
}

export const MIXED_CHALLENGES: readonly MixedChallenge[] = [
    {
        id: "weather-buoy",
        title: "Noisy ocean buoy",
        scenario:
            "A weather buoy sends 4-bit temperature readings over radio. Static occasionally flips one bit in a packet, and the buoy cannot retransmit.",
        correct: "torn-qr",
        whyRight:
            "Three overlapping check bits (Hamming(7,4)) locate and repair any single flipped bit on the receiver side with only 3 extra bits.",
        whyOtherFails:
            "Encryption, compression, and voting rules cannot locate a flipped bit in a noisy packet."
    },
    {
        id: "slow-beacon",
        title: "Tiny telemetry link",
        scenario:
            "A balloon sends thousands of status letters (mostly E, T, and A) over a tiny link with no pauses between letters. Battery life depends on sending fewer bits.",
        correct: "shorter-messages",
        whyRight:
            "A prefix-free Huffman tree gives short codes to E, T, and A while guaranteeing no two words collide without pauses.",
        whyOtherFails:
            "Fixed-width codes waste battery on common letters, and adding check bits or encryption does not shrink the stream."
    },
    {
        id: "club-trip",
        title: "Three-way club vote",
        scenario:
            "25 students rank three trip cities. City A has 10 first-place votes, while the other 15 students all rank City B ahead of City A.",
        correct: "fair-elections",
        whyRight:
            "A pairwise Condorcet check notices that 15 of 25 students prefer City B over City A — catching the failure that 1st-place plurality hides.",
        whyOtherFails:
            "This is a preference-aggregation problem, not a bit-noise, compression, or secrecy problem."
    },
    {
        id: "intercepted-dispatch",
        title: "Repeated keyword leak",
        scenario:
            "A team encrypts long status notes by shifting letters with a 5-letter keyword. An outsider has intercepted 400 letters of ciphertext.",
        correct: "secret-messages",
        whyRight:
            "Kasiski’s repeated chunks break a 5-letter repeating shift on 400 letters. Only removing repetition (a fresh pad or modern stream cipher) stops letter counting.",
        whyOtherFails:
            "Check bits and Huffman trees don’t hide letter statistics from a codebreaker."
    },
    {
        id: "order-sorting",
        title: "Sorting clinic appointments",
        scenario:
            "A clinic has 10,000 appointment records in random order and needs them sorted by timestamp in milliseconds.",
        correct: "none",
        whyRight:
            "None of the four lab tools solves sorting. Knowing when a tool does not apply keeps you from forcing the wrong method onto a problem.",
        whyOtherFails:
            "Ciphers, check bits, prefix codes, and voting rules are built for secrecy, noise, size, and rankings — not ordering records."
    },
    {
        id: "scratched-burst",
        title: "Deep scratch across 4 bits",
        scenario:
            "A barcode gets a single deep scratch that wipes out 4 adjacent bits inside one 7-bit block at the exact same time.",
        correct: "none",
        whyRight:
            "Single-bit Hamming(7,4) only repairs 1 flip per 7-bit block — flipping 2 or more bits causes a misread. Real QR codes need byte-level Reed–Solomon codes instead.",
        whyOtherFails:
            "Even overlapping bit-level check bits fail on multi-bit bursts inside one block."
    }
]

export function scoreMixedRun(answers: Readonly<Record<string, ToolChoice>>): {
    readonly correct: number
    readonly answered: number
    readonly total: number
} {
    let correct = 0
    let answered = 0
    for (const item of MIXED_CHALLENGES) {
        const picked = answers[item.id]
        if (picked !== undefined) {
            answered++
            if (picked === item.correct) correct++
        }
    }
    return { correct, answered, total: MIXED_CHALLENGES.length }
}
