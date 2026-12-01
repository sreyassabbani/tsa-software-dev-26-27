import type { Unavailable } from "@/app/translator/client"
import type { QrDetailKey, QrStep } from "@/labs/torn-qr"
import type { SmudgeRun } from "@/labs/torn-qr/smudge"

export const opening = {
    title: "Why does this QR code scan?",
    top: "Smudged QR code",
    story: "A rain-smudged code still opens the café menu.",
    menu: "Menu opened",
    sample: "Sample message",
    setup: "Try the same problem with four squares: each is a 0 or a 1.",
    ask: "What would you send so the phone could read this after one square changes?",
    submit: "What would the phone read?"
}

export const writing = {
    title: "Here’s your idea again",
    sentence: "Your idea",
    retry: "What would these words do?",
    hand: "Can I build it by hand?",
    words: "Can I put it in words?",
    rerun: "What would this change?",
    working: "I’m turning your words into squares.",
    back: "Can I edit my words?",
    tooLong: (limit: number) => `Use ${limit} characters or fewer so I can read it.`
}

export const reading = {
    stuck: "I got stuck on your words",
    ambiguous: (count: number) => `I can read that ${count} ways`,
    option: (i: number) => `I meant this one (${i + 1})`,
    noMeaning: "Tell me what you’d send and how you’d make it.",
    waitHint: "I’m looking at your words again.",
    hint: "Can I get a hint?",
    fallback: "What would you send for 1011?",
    understood: "I followed:",
    unsure: "I got stuck at:",
    errors: {
        offline: "This device is offline, so I can’t read new words here.",
        "no-model": "I can’t read new words here right now.",
        timeout: "I ran out of time reading that.",
        error: "I couldn’t read that just now."
    } satisfies Record<Unavailable["reason"], string>,
    details: {
        "what-to-send": "What would you send for 1011?",
        "repeat-count": "How many times would you send it?",
        "repeat-order": "What order would the squares go in?",
        "which-bits": "Which message squares would affect the one you add?",
        "bit-meaning": "When would the square you add show 1?"
    } satisfies Record<QrDetailKey, string>,
    collision: "Two messages look the same",
    same: "That sends the same squares",
    collisionFor: (a: string, b: string, sent: string) =>
        `Both ${a} and ${b} send ${sent}, so the phone can’t tell them apart.`
}

const positions = (covers: readonly number[]) => covers.map((i) => i + 1).join(", ")

export const hand = {
    title: "Here’s what you can send",
    original: "Send the message first",
    originalOnly: "Send the four message squares.",
    extraOnly: "Send only what you make below.",
    add: "Add a square",
    addCopy: "Send a copy",
    added: (i: number) => `Extra square ${i + 1}`,
    chooseSquares: "Which squares does it use?",
    source: (i: number) => `Use message square ${i + 1}`,
    when: "Show 1 when the number of 1s is",
    choose: "Choose…",
    odd: "Odd",
    even: "Even",
    meaning: "Odd: 1 or 3. Even: 0, 2 or 4.",
    copies: "Times sent",
    order: "What gets copied?",
    row: "The whole strip",
    each: "Each square in a row",
    backwards: "The whole strip, then backward",
    remove: (i: number) => `Remove step ${i + 1}`,
    tooMany: (max: number) => `Fit what you send into ${max} squares.`,
    incomplete: "Choose the squares and when they make a 1.",
    noSquares: "Send the message or add a square.",
    preview: "What you’d send",
    submit: "What would these steps do?",
    describe: (step: QrStep): string => {
        switch (step.kind) {
            case "check-bit":
                return `Add 1 if squares ${positions(step.covers)} have an ${step.when} number of 1s.`
            case "count":
                return `Write the number of 1s in squares ${positions(step.covers)} using 0s and 1s.`
            case "repeat":
                return `Send each square ${step.times} times in a row.`
            case "resend":
                return `Send the strip ${step.times} times${step.order === "backwards" ? ", with copies backward" : ""}.`
            case "table-bit":
                return step.ones.length ? `Add 1 for ${step.ones.join(", ")}.` : "Add a 0."
        }
    }
}

export const run = {
    title: "Here’s what your idea sends",
    action: "Drag or tap across squares to turn them over.",
    more: "Where would this fail?",
    edit: "Can I change what I send?",
    sent: "You send",
    received: "Phone sees",
    empty: (i: number) => `Square ${i + 1}, empty`,
    scratched: (label: string) => `${label}, scratched`,
    tile: (i: number, bit: number) => `Square ${i + 1}, ${bit}`,
    fold: (count: number) =>
        count ? `${count} ${count === 1 ? "square" : "squares"} flipped` : "Strip sent",
    blank: (count: number) =>
        `${count} scratched ${count === 1 ? "spot is" : "spots are"} now blank.`,
    result: "Phone read",
    resultFor: ({ decoded, outcome }: SmudgeRun) =>
        decoded.kind === "decoded"
            ? decoded.word.join(" ")
            : outcome === "noticed"
              ? "Spotted a change"
              : "Can’t tell",
    right: "Read correctly",
    fixed: "Found and fixed the change",
    fixedAt: (spot: number) => `Found and fixed square ${spot + 1}`,
    missed: "Read it wrong without noticing",
    misread: "Spotted a change and read it wrong",
    noticed: "Something changed. Which square?",
    noticedMany: "Something changed. Several messages still fit.",
    possible: "Possible squares",
    uncertain: "More than one match",
    closestCount: (count: number, distance: number) =>
        `${count} matches, each ${distance} ${distance === 1 ? "square" : "squares"} away.`,
    closest: "What could the phone match?",
    candidates: "Closest messages",
    candidate: (from: string, distance: number) =>
        `${from} · ${distance} ${distance === 1 ? "square" : "squares"} away`
}

export const snag = {
    searching: "I’m trying the smudges your strip might get.",
    fold: "Snag’s smudge",
    heldFold: "Snag found no break",
    skip: "What did Snag find?",
    title: "Here’s where it fails",
    heldTitle: "Every smudge I tried held up",
    single: "One changed square was enough.",
    double: "Every one-square smudge held up, so I tried two.",
    doubleAgain: "Every one-square smudge held up. Here’s another two-square smudge.",
    different: "You spotted one weak spot. This smudge does something different.",
    next: "You found one weak spot. Here’s another.",
    same: "You already found the weak spot I found.",
    held: "I tried every one- and two-square smudge on every message.",
    message: "Original message",
    first: "Can I change what I send?",
    reveal: "Who worked on this first?"
}

export const rerun = {
    title: "Here are your earlier smudges",
    fold: "Earlier smudges",
    original: "Without a smudge",
    own: "Your smudge",
    snag: "Snag’s smudge",
    before: "Before",
    now: "Now",
    fixed: "Fixed",
    stillBroken: "Still breaks",
    stillWorks: "Still works",
    regressed: "Now breaks",
    more: "Where would this fail now?",
    evidence: "What would the phone see?",
    read: (result: SmudgeRun) =>
        result.outcome === "missed"
            ? "Missed the change"
            : result.outcome === "misread"
              ? "Spotted it, read it wrong"
              : run.resultFor(result),
    spots: (spots: readonly number[]) =>
        `${spots.length === 1 ? "Square" : "Squares"} ${positions(spots)} flipped`
}

export const history = {
    title: "Richard Hamming",
    matchTitle: "You found Hamming’s idea",
    relatedTitle: "Hamming tried the same problem",
    paper: "Hamming’s paper",
    youMade: "What you sent",
    yourGroups: "Your three groups",
    theirGroups: "His three groups",
    story: "At Bell Labs, a bad mark could stop a computer job.",
    exact: "Both sets find the changed square by giving each square its own combination of groups.",
    grid: "Your row and column marks meet at the square that changed.",
    copies: "Hamming also described repeating each square so the copies can outvote a wrong one.",
    detection:
        "Your strip spots a single change, and Hamming’s goes a step further by pointing to the square.",
    generic:
        "Hamming gave each square its own pattern of clues so a single change could be located.",
    qr: "A QR code uses Reed–Solomon error correction to handle larger smudges.",
    reed: "Reed and Solomon’s paper",
    standard: "How QR codes recover",
    source: "How does a QR code do it?",
    realLife: "Where else would this work?"
}

export const life = {
    title: "Try it with playing cards",
    finishTitle: "Here’s what your idea found",
    setup: "Your friend flips one card while you look away.",
    source: "The card-flip activity",
    faces: "Face down = 0 · Face up = 1",
    sample: "Sample cards, laid out using your idea",
    hide: "Can my friend flip one?",
    show: "Which card does my idea find?",
    hideHelp: "Look away while your friend turns over exactly one card.",
    noticed: "Your idea spotted the flip. Which card?",
    noGuess: "Your idea missed the flip.",
    foundCard: (index: number) => `Your idea found card ${index + 1}.`,
    print: "Can I try a printed QR code?",
    more: "Try this on paper",
    map: "What comes after this?",
    finish: "New question",
    flipped: "Card flipped",
    back: "Back to the card trick"
}

export const print = {
    title: "Try a smudge on paper",
    introduction: "Print this page, make one small mark on a square, then try your phone’s camera.",
    action: "Print",
    sample: (copy: number) => `Copy ${copy}`,
    alt: "Scannable QR code",
    outcome: "Both codes open the same text.",
    fact: "The highest recovery level can restore about 30% of the codewords.",
    source: "QR code recovery levels",
    reference: "Denso Wave"
}

export const trail = (count: number) => `Your steps · ${count}`
