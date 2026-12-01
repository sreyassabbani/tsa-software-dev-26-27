import type { Unavailable } from "@/app/translator/client"
import type { QrDetailKey, QrStep } from "@/labs/torn-qr"
import type { SmudgeRun } from "@/labs/torn-qr/smudge"

export const opening = {
    title: "Why does it still scan?",
    top: "Error correction",
    story: "Rain smudged this café’s QR code, but your phone still opens the menu.",
    menu: "Café menu opened",
    sample: "Sample message",
    zoom: "Sample squares",
    key: "White is 0. Black is 1.",
    smudged: "After a smudge",
    changed: "The smudge turns the third square from 1 to 0.",
    ask: "What would you print so the phone can recover 1 0 1 1 if one square flips?",
    help: "Keep the four squares and add any extra 0s or 1s you like.",
    submit: "What would my idea print?"
}

export const writing = {
    title: "Here’s your idea to change",
    sentence: "Your idea",
    hand: "Can I build it by hand?",
    words: "Can I put it in words?",
    working: "Turning your idea into squares…",
    back: "Can I edit my words?",
    tooLong: (limit: number) => `Try describing your idea in ${limit} characters or fewer.`
}

export const reading = {
    stuck: "What would go on the paper?",
    unavailable: "You can keep going by hand",
    named: "How would you make the squares?",
    ambiguous: "Which strip matches your idea?",
    option: (i: number) => `I meant strip ${i + 1}`,
    noMeaning: "Here you can change which 0s and 1s go on the paper.",
    ownWords: "Describe what you’d print for any four-square message.",
    waitHint: "Looking for a hint…",
    hint: "Can I get a hint?",
    fallback: "Start with 1 0 1 1 and picture the full strip you’d print.",
    understood: "I followed:",
    unsure: "I got stuck at:",
    errors: {
        offline: "Reading new sentences needs a connection, and your words are saved here.",
        "no-model": "The sentence reader is unavailable, and your words are saved here.",
        timeout: "The sentence reader took too long, and your words are saved here.",
        error: "The sentence reader is unavailable, and your words are saved here."
    } satisfies Record<Unavailable["reason"], string>,
    details: {
        "what-to-send": "Which squares go on the paper?",
        "repeat-count": "How many times would you print it?",
        "repeat-order": "What order would the squares go in?",
        "which-bits": "Which squares affect the one you add?",
        "bit-meaning": "When would the square you add show 1?"
    } satisfies Record<QrDetailKey, string>,
    collision: "Two messages look the same",
    same: "That sends the same squares",
    collisionFor: (a: string, b: string, sent: string) =>
        `Both ${a} and ${b} send ${sent}, so the phone can’t tell them apart.`
}

const positions = (covers: readonly number[]) => covers.map((i) => i + 1).join(", ")

export const hand = {
    title: "Build the strip you’d print",
    original: "Start with the four message squares",
    originalOnly: "Start with the four message squares.",
    extraOnly: "Start with an empty strip.",
    add: "Add a square",
    addCopy: "Copy squares",
    added: (i: number) => `Extra square ${i + 1}`,
    chooseSquares: "Which squares does it use?",
    source: (i: number) => `Use message square ${i + 1}`,
    when: "Show 1 when the number of 1s is",
    choose: "Choose…",
    odd: "Odd",
    even: "Even",
    meaning: "Odd: 1 or 3. Even: 0, 2 or 4.",
    copies: "Total times printed",
    order: "What gets copied?",
    row: "The whole strip",
    each: "Each square in a row",
    backwards: "The whole strip, then backward",
    remove: (i: number) => `Remove step ${i + 1}`,
    tooMany: (max: number) => `Fit what you send into ${max} squares.`,
    incomplete: "Choose the squares and when they make a 1.",
    noSquares: "Start with the message or add a square.",
    preview: "What you’d print",
    submit: "What would my strip do?",
    describe: (step: QrStep): string => {
        switch (step.kind) {
            case "check-bit":
                return `Add 1 if squares ${positions(step.covers)} have an ${step.when} number of 1s.`
            case "count":
                return `Write the number of 1s in squares ${positions(step.covers)} using 0s and 1s.`
            case "repeat":
                return `Print each square ${step.times} times in a row.`
            case "resend":
                return `Print the strip ${step.times} times${step.order === "backwards" ? ", with copies backward" : ""}.`
            case "table-bit":
                return step.ones.length ? `Add 1 for ${step.ones.join(", ")}.` : "Add a 0."
        }
    }
}

export const run = {
    title: "Here’s what your idea prints",
    action: "Tap or drag across squares to smudge them.",
    more: "Where would Snag’s smudge break it?",
    revisit: "Did I fix the earlier smudges?",
    edit: "Can I change what I print?",
    sent: "On paper",
    received: "Phone sees",
    empty: (i: number) => `Square ${i + 1}, empty`,
    scratched: (label: string) => `${label}, scratched`,
    tile: (i: number, bit: number) => `Square ${i + 1}, ${bit}`,
    fold: (count: number) =>
        count ? `${count} ${count === 1 ? "square" : "squares"} flipped` : "Your printed strip",
    blank: (count: number) =>
        `${count} scratched ${count === 1 ? "spot is" : "spots are"} now blank.`,
    result: "Phone opened",
    noResult: "Phone couldn’t open a message",
    comparedTo: "Original message",
    scanning: "Phone is scanning…",
    how: "How was this strip made?",
    resultFor: ({ decoded, outcome }: SmudgeRun) =>
        decoded.kind === "decoded"
            ? decoded.word.join(" ")
            : outcome === "noticed"
              ? "Spotted a change"
              : "Can’t tell",
    right: "Read correctly",
    fixed: "Found and fixed the change",
    fixedAt: (spot: number) => `Found and fixed square ${spot + 1}`,
    missed: "Opened the wrong message without noticing",
    misread: "Spotted a change and read it wrong",
    noticed: "Spotted a change but couldn’t tell which square.",
    noticedMany: "Spotted a change but several messages still fit.",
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
    searching: "I’m trying smudges on your strip.",
    fold: "Snag’s smudge",
    heldFold: "Snag found no break",
    skip: "What did Snag find?",
    title: "Here’s where your strip breaks",
    heldTitle: "Your strip held up",
    single: "One changed square was enough.",
    double: "Every one-square smudge held up, so I tried two.",
    doubleAgain: "Every one-square smudge held up. Here’s another two-square smudge.",
    different: "You spotted one weak spot. This smudge does something different.",
    next: "You found one weak spot. Here’s another.",
    same: "You already found the weak spot I found.",
    held: "I tried every one- and two-square smudge on every message.",
    first: run.edit,
    reveal: "Who else tried this?"
}

export const rerun = {
    title: "Here are the same smudges",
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
    more: "What would Snag try next?",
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
    youMade: "What you printed",
    yourGroups: "Your three groups",
    theirGroups: "His three groups",
    story: "A single bad mark could stop Hamming’s computer jobs at Bell Labs.",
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
    source: "How does a QR code recover?",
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
    more: "Where did this card trick come from?",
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

export const progressLabels = ["Make", "Smudge", "Improve", "Meet", "Use it"] as const
