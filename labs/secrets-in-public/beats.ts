/**
 * The secrets-in-public lab's scenes: the problem (agree on a number while everyone
 * listens), the break, and the reveal. They are data, so the break can replay the
 * exact numbers Snag recovered from this learner's own exchange.
 */
import { createTimeline, type StandardVisual, type Timeline } from "../../engine/timeline"
import type { KeyEvidence } from "./arsenal"
import { diffieHellman, gchq } from "./history"

export type KeyFamilyId = "power-large" | "power-small" | "arithmetic" | "plain"

export const open: Timeline<StandardVisual> = createTimeline<StandardVisual>("open", [
    {
        id: "problem",
        durationMs: 4500,
        caption:
            "Maya and Sam have never met in private. Everyone on the room channel hears every message.",
        visual: {
            kind: "title",
            kicker: "No shared secret yet",
            text: "Agree on a number in public"
        }
    },
    {
        id: "stakes",
        durationMs: 4800,
        caption: "They each hold one private number. How can they end up with the same secret key?",
        visual: {
            kind: "title",
            kicker: "The eavesdropper listens",
            text: "Mix in public, keep the key hidden"
        }
    }
])

export function cruxFor(evidence: KeyEvidence): Timeline<StandardVisual> {
    return createTimeline<StandardVisual>("crux", [
        {
            id: "recovered",
            durationMs: 4200,
            caption: evidence.methodNote,
            visual: {
                kind: "title",
                kicker: "Found Maya’s secret",
                text: String(evidence.recoveredMaya)
            }
        },
        {
            id: "shared",
            durationMs: 3600,
            caption: `From the public messages, the listener got the exact shared key: ${evidence.sharedKey}.`,
            visual: {
                kind: "title",
                kicker: "Shared key read",
                text: String(evidence.sharedKey)
            }
        }
    ])
}

// Keyed by every family id, so the type checker refuses a family without a scene
// and no rule can reach the reveal with nothing to show.
const reveals: Record<
    KeyFamilyId,
    {
        readonly kicker: string
        readonly title: string
        readonly story: string
        readonly theirs: readonly string[]
    }
> = {
    "power-large": {
        kicker: `${diffieHellman.by} · ${diffieHellman.year}`,
        title: "Diffie–Hellman key exchange",
        story: `In 1976 Whitfield Diffie and Martin Hellman showed two strangers can agree on a secret over a public channel using modular powers—and in 1997 GCHQ revealed Malcolm Williamson had found the same idea secretly in 1974 (${gchq.when}).`,
        theirs: [
            "Raise public g to your secret mod p",
            "Reversing powers on huge primes is infeasible",
            "Powers HTTPS and chat key setup"
        ]
    },
    "power-small": {
        kicker: `${diffieHellman.by} · ${diffieHellman.year}`,
        title: "Small-clock key exchange",
        story: "The mixing step is the exact Diffie–Hellman idea, but on a tiny clock anyone can test every secret exponent by hand—real internet connections use primes hundreds of digits long.",
        theirs: ["Same modular-power shape", "Needs a huge prime modulus to resist search"]
    },
    arithmetic: {
        kicker: "Invertible clock arithmetic",
        title: "Additive / multiplicative mix",
        story: "Addition and multiplication wrap around a clock, yet anyone who sees the public base can subtract or divide back to your secret in one step.",
        theirs: ["Easy to invert modulo p", "Public base + message reveals secret"]
    },
    plain: {
        kicker: "Open channel",
        title: "Unprotected secret",
        story: "Sending the secret directly across a public wire lets every listener read it immediately.",
        theirs: ["No hiding step", "Listener reads both numbers"]
    }
}

export function revealFor(
    familyId: KeyFamilyId,
    yours: readonly string[]
): Timeline<StandardVisual> {
    const item = reveals[familyId]
    return createTimeline<StandardVisual>("reveal", [
        {
            id: "who",
            durationMs: 4200,
            caption: item.kicker,
            visual: { kind: "title", kicker: "You just invented", text: item.title }
        },
        {
            id: "story",
            durationMs: 6500,
            caption: item.story,
            visual: { kind: "title", kicker: gchq.when, text: "1976 / 1997" }
        },
        {
            id: "compare",
            durationMs: 5500,
            caption: "Compare your mixing rule with history.",
            visual: {
                kind: "compare",
                left: { label: "Yours", rows: yours.length > 0 ? yours : ["Your mixing rule"] },
                right: { label: "Theirs", rows: item.theirs }
            }
        }
    ])
}

export const followUpCase = {
    title: "Paint cans on a porch",
    prompt: "Two friends start with yellow paint in public. Each secretly stirs in a private color and leaves the mixed bucket on the porch, then stirs their own secret color into the other friend's bucket. Why can a passerby not easily undo the mix?",
    choices: [
        {
            id: "one-way",
            label: "Combining colors is easy forward, while separating mixed paint back out is hard",
            correct: true,
            feedback: "Right—public key agreement relies on a one-way step that commutes both ways."
        },
        {
            id: "hidden-base",
            label: "Because nobody knows they started with yellow paint",
            correct: false,
            feedback:
                "Everyone saw the yellow starting paint; what protects them is that unmixing is hard."
        }
    ]
} as const
