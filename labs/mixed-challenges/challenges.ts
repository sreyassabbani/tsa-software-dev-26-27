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
        label: "A cipher",
        hint: "Keep a message unreadable to outsiders"
    },
    {
        id: "torn-qr",
        label: "Check bits",
        hint: "Find and fix a flipped bit"
    },
    {
        id: "shorter-messages",
        label: "Shorter codes for common letters",
        hint: "Send fewer bits, with no gaps between letters"
    },
    {
        id: "fair-elections",
        label: "A way to count votes",
        hint: "Pick one winner from ranked ballots"
    },
    {
        id: "none",
        label: "None of these fit",
        hint: "This needs a different idea"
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
            "A weather buoy radios temperatures as 4 bits at a time. Static sometimes flips one of them, and the buoy can’t send again.",
        correct: "torn-qr",
        whyRight:
            "Hamming’s 3 check bits let the receiver find any one flipped bit and flip it back, for just 3 extra bits.",
        whyOtherFails: "Ciphers, shorter codes and vote counting can’t tell you which bit flipped."
    },
    {
        id: "slow-beacon",
        title: "Weather balloon on a battery",
        scenario:
            "A balloon radios thousands of letters home, mostly E, T and A, with no gaps between them. Every bit sent drains the battery.",
        correct: "shorter-messages",
        whyRight:
            "Huffman’s method gives E, T and A the shortest codes, and no code starts another, so the receiver never mixes up where a letter ends.",
        whyOtherFails:
            "Check bits and ciphers make the message longer or the same length, never shorter."
    },
    {
        id: "club-trip",
        title: "Three-way club vote",
        scenario:
            "25 students rank three cities for a trip. City A is 10 students’ 1st choice. The other 15 all put City B above City A.",
        correct: "fair-elections",
        whyRight:
            "Comparing cities one-on-one shows 15 of 25 students prefer B to A, which counting only 1st choices hides.",
        whyOtherFails:
            "Nothing here is secret, noisy or too long. It’s about turning many rankings into one choice."
    },
    {
        id: "intercepted-dispatch",
        title: "Repeated keyword leak",
        scenario:
            "A team scrambles its notes by shifting letters with a repeating 5-letter keyword. An outsider has copied 400 scrambled letters.",
        correct: "secret-messages",
        whyRight:
            "In 400 letters, the repeating keyword leaves repeated chunks, and Kasiski’s method uses them to read it. A random key that never repeats stops that.",
        whyOtherFails: "Check bits and shorter codes don’t hide anything from a codebreaker."
    },
    {
        id: "order-sorting",
        title: "Sorting clinic appointments",
        scenario: "A clinic has 10,000 appointments in random order and needs them sorted by time.",
        correct: "none",
        whyRight:
            "None of the four labs is about sorting. Spotting that keeps you from forcing the wrong tool onto a problem.",
        whyOtherFails:
            "Ciphers hide, check bits repair, short codes shrink and vote counts choose. None of them puts things in order."
    },
    {
        id: "scratched-burst",
        title: "A deep scratch on a barcode",
        scenario: "One deep scratch wipes out 4 bits in a row, all inside the same 7-bit group.",
        correct: "none",
        whyRight:
            "Hamming’s code fixes one flip per 7 bits. Four flips in one group get misread. Real QR codes use Reed and Solomon’s stronger code for exactly this.",
        whyOtherFails: "No tool from these labs survives that many flips in one group."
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
