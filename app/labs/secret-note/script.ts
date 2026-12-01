/**
 * Every string the secret-note lab shows, in the order a learner meets them.
 * Based on docs/software-dev/secret-script.md. Some lines are shortened for
 * phone cards, and interactive controls have labels of their own.
 */
import type { NotACipher } from "@/engine/translation"
import type { DetailKey } from "@/labs/secret-messages/details"

const quoted = (words: string) => `“${words}”`

export const note = {
    title: "Can you hide a note?",
    subtitle: "Scramble a note Maya can undo before Dad peeks, then see if Snag can read it.",
    sample: "Sample note",
    /** Not in the script: the tap that unfolds the note. */
    open: "Unfold the note",
    text: "The birthday card is in the hall closet on the shelf above the shoes, inside the bag with the spare wrapping paper. Can you get it when Dad goes to put the kettle on? Ask everyone to sign the inside and leave the front blank so Leo has room to draw. There is a blue pen in the kitchen drawer by the tea towels. Put the card back in the bag when you are done. I will bring it out with the cake after we clear the plates.",
    art: "A folded note passes between Dad and Maya.",
    dad: "Dad",
    maya: "Maya",
    to: "For Maya",
    box: "How would you scramble the note?",
    placeholder: "Tell Maya what to do with the letters",
    submit: "What would Maya get?",
    byHand: "Can I show an example?",
    nudge: "Start small. What would you do to one letter?"
}

export const milestones = {
    label: "Your progress",
    write: "Scramble",
    test: "Test",
    history: "Meet the inventor",
    use: "Use it"
}

export const reading = {
    working: "Trying your idea on the note…",
    stop: "Can I show an example instead?"
}

export const hand = {
    firstTitle: "Show what Maya should get.",
    given: "Words from your note",
    becomes: "Your scrambled words",
    submit: note.submit,
    another: "Can I add another example?",
    words: "Can I describe my idea?",
    anotherOpening: "Yes. Give me another pair of words to compare.",
    pairGiven: "Words you start with",
    pairBecomes: "Your scrambled words",
    /** Not in the script: takes an added pair away again. */
    removePair: "Remove",
    moreTitle: "I need one more word.",
    nextWord: "Add this word to your example",
    mismatchTitle: "I couldn't follow that example.",
    retryExample: "Can you show me the change on another word?",
    unseenTitle: "What about the other letters?",
    unseen: (letters: readonly string[]) =>
        `Your examples didn't show what happens to ${letters.join(", ")}.`,
    unseenLabel: (letter: string) => `What ${letter} becomes`,
    useLetters: "Use the letters I put in",
    leaveLetters: "Leave them as they are",
    wordsTitle: "Yes. Describe what you did to the letters."
}

export const detail = {
    title: "I need one more detail.",
    said: "What you told Maya",
    tooLong: "Shorten your sentence to make room for your answer.",
    opening: (sentence: string) => `I can start from ${quoted(sentence)}.`,
    codeWord: "What would Maya do with the code word?",
    questions: {
        "what-happens": "What happens to the letter E?",
        "shift-amount": "How many places does a letter move?",
        "each-amount": "How do you decide how far each letter moves?",
        keyword: "Which word does Maya use?",
        "which-position": "Do you count from the start of the note or from the start of each word?",
        "column-count": "How many letters go in each row?",
        "decoy-spacing": "How many letters go between the extras?",
        "decoy-letters": "Which letters do you add?",
        "letters-table": "Which letter turns into which?"
    } satisfies Record<DetailKey, string>,
    box: "Your answer",
    submit: note.submit
}

export const compare = {
    title: "Which note did you mean?",
    handTitle: "Which note did you mean?",
    sample: "Short sample",
    same: "They give Maya the same note here.",
    samples: [
        "Pack my box with five dozen liquor jugs",
        "The quick brown fox jumps over a lazy dog",
        "Aaa aa a aaaaaaaa"
    ],
    more: "See the other steps",
    each: "Pick the one that matches what you meant.",
    /** The script's short descriptions aren't written by the engine, so ways are numbered. */
    way: (n: number) => `Way ${n}`,
    meant: (n: number) => `I meant way ${n}`,
    changeWords: "Can I change what I wrote?",
    oneMore: "Can I show you one more word?",
    edited: "Yes. Here's what you wrote.",
    next: "Yes. Here's the next word from your note."
}

export const unreadable = {
    title: "Can you show what Maya gets?",
    namedMethod: "Tell Maya what to do with the letters.",
    notACipher: {
        hiding: "What would you put on the note for Maya to read?",
        "code-words": "This note uses changes to letters.",
        other: undefined
    } satisfies Record<NotACipher, string | undefined>,
    unsupported: "Show what you would write for the first few words.",
    offline: "You can show your idea by hand while you're offline.",
    unavailable: "Reading new sentences is paused.",
    retry: "Can I try these words?",
    askHint: "Can I get a hint?",
    pending: "I'm looking at your words again.",
    understood: "I followed this part:",
    unclear: "I got stuck here:",
    hintFallback: "What would Maya do first?",
    byHand: note.byHand,
    box: note.box
}

export const steps = {
    opening: "Here's what Maya would get.",
    said: "Your idea",
    layout: "I added the spaces and punctuation back here.",
    start: "Your note",
    step: (n: number) => `Step ${n}`,
    gets: "What Maya gets",
    whole: "See the whole note",
    maya: "Can Maya get my note back?",
    change: "Can I change what I wrote?"
}

export const playback = {
    label: "Playback",
    back: "Back a step",
    next: "Next step",
    replay: "Replay",
    pause: "Pause",
    play: "Play",
    result: "Show result",
    all: "See each step",
    undo: (n: number) => `Undo step ${n}`
}

export const maya = {
    yes: "Yes, Maya gets it back.",
    /** Not in the script: labels the two rows of the undo. */
    sees: "What Maya gets",
    undoes: "After she undoes your steps",
    stuck: (step: number) => `Maya gets stuck at step ${step}.`,
    collision: (symbol: string, original: string) =>
        `She sees ${symbol} where you wrote ${original}.`,
    couldBe: (could: readonly string[]) => `Could stand for ${list(could)}`,
    spaces: "Maya uses the original word lengths here.",
    before: "Before this step",
    after: "What Maya sees",
    someoneElse: "Could Snag read it too?",
    again: "Could Snag read this version?",
    change: "Can I change how I scramble it?"
}

export type Era = 1586 | 1863 | 1883 | 1922 | 1925

/** Snag's opening for each year, then the sourced line behind a tap. */
export const years: Record<Era, { tool: string; known: string; sources: readonly Link[] }> = {
    1586: {
        tool: "Letter counts",
        known: "I can try taking out extra letters, as Thomas Phelippes did in 1586.",
        sources: [
            {
                label: "Thomas Phelippes, The National Archives",
                url: "https://www.nationalarchives.gov.uk/education/resources/baffled-cipher/"
            }
        ]
    },
    1863: {
        tool: "Repeated letters",
        known: "In 1863, Friedrich Kasiski published a way to use the gaps between repeated chunks of letters.",
        sources: [
            { label: "Kasiski's book", url: "https://books.google.com/books?id=fB5dAAAAcAAJ" }
        ]
    },
    1883: {
        tool: "Your instructions",
        known: "In 1883, Auguste Kerckhoffs wrote that a message should stay safe even if the other side knows how you scrambled it. If your instructions use a separate secret, Maya still keeps it.",
        sources: [
            {
                label: "Kerckhoffs, La cryptographie militaire",
                url: "https://www.petitcolas.net/kerckhoffs/"
            }
        ]
    },
    1922: {
        tool: "Comparing counts",
        known: "This time I can also compare sets of letter counts, using a method William F. Friedman published in 1922.",
        sources: [
            {
                label: "Friedman, Riverbank Publication 22",
                url: "https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/publications/folder_233/41761039080018.pdf"
            }
        ]
    },
    1925: {
        tool: "Starting words",
        known: "In 1925, Marcel Givierge described how to work out a short starting word.",
        sources: [
            {
                label: "Givierge, Cours de cryptographie, ch. VI",
                url: "https://cnum.cnam.fr/PDF/cnum_8Y88.pdf#page=96"
            }
        ]
    }
}

export type Link = { readonly label: string; readonly url: string }

export const attack = {
    opening: "Snag tries to read your note.",
    later: "Snag tries again with newer clues.",
    timeline: "Clues available by year",
    available: (tool: string) => `Now trying: ${tool.toLowerCase()}`,
    sealed: "Held",
    opened: "Read",
    trying: "Trying",
    /** Not in the script: the tap that opens the sourced line. */
    known: (year: number) => `What I know in ${year}`,
    simulation: "This simulation uses a modern search to test its guesses.",
    sees: "What I can see",
    refused: "I couldn't try those steps.",
    progress: (era: number) => `the note to Maya in ${era}`,
    fullRead: "See the whole note I read",
    repeatGap: (gap: number) => `${gap} letters apart`,
    read: "I read your note.",
    counting: (symbol: string, count: number, guess: string) =>
        `I counted ${symbol} ${count} times and tried it as ${guess}.`,
    order: (width: number) =>
        `I tried putting the letters back in order. They made words again when I lined them up in rows of ${width}.`,
    extra: (count: number, gap: number) =>
        `I took out ${count} letters, one after every ${gap} letters. Here's what was left.`,
    repeats: (chunk: string, gap: number, length: number) =>
        `I found ${chunk} twice, ${gap} letters apart. The gaps helped me work out that the word you used had ${length} letters.`,
    instructions: (count: number) =>
        `I tried ${count} ways to fill in what I was missing. Here's what I had and what I read.`,
    starting: (word: string) =>
        `I worked out the starting word ${word}. Then the first letters I read helped me read the rest.`,
    held: (year: number) => `I couldn't read your note with what I had in ${year}.`,
    change: maya.change,
    who: "Who else had this idea?",
    next: "Could Snag read it with newer clues?",
    earlierYears: "See the years it held",
    /** Not in the script: labels for the evidence. */
    had: "The instructions I had",
    got: "What I read",
    tried: "What I tried",
    counted: "Most common symbols in your note"
}

/** What Snag did, by the engine's technique id. Not in the script: row labels. */
export const techniques: Record<string, string> = {
    "letter-counting": "Counting symbols",
    transposition: "Putting letters back in order",
    decoys: "Taking out extra letters",
    kasiski: "Finding repeated chunks",
    "captured-instructions": "Reading your instructions",
    "instructions-and-letter-counts": "Using your instructions and letter counts",
    autokey: "Working out a starting word",
    "instructions-and-starting-key": "Using your instructions and a starting word"
}

/** Steps whose secret Snag doesn't get from the instructions. */
export const hidden = {
    value: "?",
    shift: "Move each letter forward by ? places.",
    table: "Change each letter into its own stand-in: ?",
    columns: "Write the letters in rows of ?, then copy them down one column at a time.",
    decoys: (letters: string) =>
        `After every ? letters, add a letter taken in turn from ${letters}.`,
    keyword: {
        repeat: "Move each letter forward by the matching letter of a word, written again and again: ?",
        message:
            "Move each letter forward by the matching letter of a starting word, then by the letters you started with: ?",
        scrambled:
            "Move each letter forward by the matching letter of a starting word, then by the new letters you wrote: ?"
    }
}

export const change = {
    opening: "Yes, try changing what Maya gets.",
    submit: "What would Maya get this time?",
    same: "These words scramble the note the same way as before.",
    again: "Can I change it again?"
}

export const retry = {
    working: "I'm trying the same things on your new version.",
    opening: "I tried the same things on your new version.",
    tried: "What I tried",
    before: "Before",
    now: "Now",
    readIt: "Read it",
    couldNot: "Couldn't read it",
    everything: "Everything I had",
    evidence: "See what gave it away",
    latest: "See what I found this time",
    still: (what: string) => `I could still read it by ${what.toLowerCase()}.`,
    other: "That old clue was gone. I found a different one in the new note.",
    failNext: "I couldn't read it this time.",
    failLast: "I couldn't read this version with the things I tried."
}

export const history = {
    exact: "I found someone who did that too.",
    related: "I found something close to your idea.",
    noMatch: "I don't have a close match.",
    you: "What you wrote",
    distance: (places: number) =>
        places === 3
            ? "You and Caesar both moved each letter three places."
            : `Caesar moved each letter three places, and you moved yours ${places} ${places === 1 ? "place" : "places"}.`,
    youHand: "What you showed me",
    /** Not in the script: the one sentence after "Here's what I can tell". */
    noneRead: (year: number) => `I could read it in ${year}.`,
    noneHeld: (year: number) => `Maya can undo it, and I couldn't read it by ${year}.`,
    translated: (by: string) => `translated by ${by}`,
    source: "Source",
    elsewhere: "Where would this help outside this room?"
}

type Reveal = {
    readonly name: string
    readonly who: string
    /** The comparison line. Absent while its claim waits on a checked source (#46). */
    readonly say?: string
    readonly passage?: { readonly text: string; readonly translator?: string }
    readonly source: Link
}

/**
 * The reveal for each family the engine recognizes. Families marked `held` keep
 * only their name, date and primary scan until #46 verifies a passage.
 */
export const reveals = {
    caesar: {
        name: "Caesar shift",
        who: "Julius Caesar, before 44 BC",
        passage: {
            text: "… substitute the fourth letter of the alphabet, namely D, for A, and so with the others.",
            translator: "J. C. Rolfe"
        },
        source: {
            label: "Suetonius, Life of Julius Caesar 56.6",
            url: "https://lexundria.com/suet_jul/56.6/r"
        }
    },
    trithemius: {
        name: "Trithemius’s climbing shift",
        who: "Johannes Trithemius, 1518",
        say: "In a book printed in 1518, Johannes Trithemius showed a set of alphabets that each start one letter later than the last. You also moved letters farther as you went.",
        // Held for #46: compare the rows with the scan before displaying them.
        source: {
            label: "Trithemius, Polygraphiae libri sex",
            url: "https://archive.org/details/b33552137"
        }
    },
    "one-time-pad": {
        name: "One-time pad",
        who: "Claude Shannon, 1949",
        say: "You used a secret list with enough letters for your note. In 1949, Claude Shannon proved what happens when a list like that is truly random, stays secret, and is used only once. The scrambled letters give away nothing about which same-length message you wrote.",
        passage: {
            text: "… intercepting the message has given the cryptanalyst no information."
        },
        source: {
            label: "Shannon, Communication Theory of Secrecy Systems, §10, p. 679",
            url: "https://doi.org/10.1002/j.1538-7305.1949.tb00928.x"
        }
    },
    transposition: {
        name: "Columnar transposition",
        who: "Spartan officials, c. 404 BC",
        say: "You moved letters around. Plutarch describes Spartan officials around 404 BC wrapping a strip around a matching rod so they could read the letters in the right order.",
        passage: {
            text: "… they write what they wish on the parchment, just as it lies wrapped about the ‘scytale’…",
            translator: "Bernadotte Perrin"
        },
        source: {
            label: "Plutarch, Life of Lysander 19.5–7",
            url: "https://www.perseus.tufts.edu/hopper/text?doc=Perseus%3Atext%3A2008.01.0047%3Achapter%3D19%3Asection%3D5"
        }
    },
    // Held for #46: a verified translated passage from Al-Kindi.
    substitution: {
        name: "Single-alphabet substitution",
        who: "Al-Kindi, the 800s",
        source: {
            label: "Al-Kindi's manuscript",
            url: "https://commons.wikimedia.org/wiki/File:Al-kindi_cryptographic.png"
        }
    },
    // Held for #46: Bellaso's own instructions for the repeating word.
    bellaso: {
        name: "Bellaso’s repeating-key cipher",
        who: "Giovan Battista Bellaso, 1553",
        source: {
            label: "Bellaso, La cifra",
            url: "https://commons.wikimedia.org/wiki/File:Bellaso_1553.JPG"
        }
    },
    // Held for #46: Vigenère's directions for continuing with the message, ff. 46r–49v.
    autokey: {
        name: "Plaintext autokey",
        who: "Blaise de Vigenère, 1586",
        source: {
            label: "Vigenère, Traicté des chiffres",
            url: "https://hdl.handle.net/2268.1/9711"
        }
    },
    // Held for #46: a specific Great Cipher entry with several numbers for one letter.
    homophonic: {
        name: "Homophonic substitution",
        who: "Antoine & Bonaventure Rossignol, 1600s",
        source: {
            label: "The Rossignols' Great Cipher",
            url: "https://commons.wikimedia.org/wiki/File:Great_Cipher.png"
        }
    }
} as const satisfies Record<string, Reveal>

export type RevealId = keyof typeof reveals

export const elsewhere = {
    opening: "Here's where your idea shows up.",
    geocache: {
        body: "On the Geocaching website, a hint can stay scrambled until a finder asks to read it.",
        match: "Geocaching uses the same idea with a distance of 13 places.",
        distance: 13,
        source: {
            label: "Geocaching Help Center, “Hints are hidden or encrypted”",
            url: "https://www.geocaching.com/help/index.php?id=19&pg=kb.printer.friendly#hints-are-hidden-or-encrypted"
        },
        label: "Sample hint",
        sample: "Under the bench",
        theirs: "On Geocaching",
        scrambled: "Haqre gur orapu",
        read: "Can I read my hint back?"
    },
    goldBug: {
        body: "In Edgar Allan Poe's “The Gold-Bug,” strange marks stand for letters in directions to buried treasure.",
        more: "Each letter has a fixed stand-in, as it does in your note.",
        source: { label: "Poe, “The Gold-Bug”", url: "https://eapoe.org/works/tales/goldbgc.htm" },
        label: "Sample directions",
        sample: "Look behind the stone",
        read: "Can I read my directions back?"
    },
    yours: "With your steps",
    answer: "Yes, your idea works here too.",
    geocacheEnding: "Here's your idea on a sample Geocaching hint.",
    directionsEnding: "Here's your idea on sample treasure directions.",
    caption: "After undoing your steps",
    readOn: "How do websites keep messages secret?",
    tls: {
        body: "When you visit a website, your browser needs to send messages that only that site can read.",
        finish: "Your browser has Maya's problem, too.",
        more: "Your browser and a website can share a fresh secret so only they can read what they send each other.",
        source: {
            label: "RFC 8446, §§ 1–2",
            url: "https://www.rfc-editor.org/rfc/rfc8446#section-2"
        }
    },
    /** Not in the script: the tap that opens the longer lines. */
    how: "How it matches",
    map: "More about secret messages",
    restart: "New question"
}

/** Folded cards, one line each. Not in the script beyond "I read the note in {year}". */
export const folded = {
    title: "What you've tried",
    note: "Your note to Maya",
    hand: "Your scrambled words",
    reading: reading.working,
    detail: (question: string) => question,
    compare: "Which way you meant",
    unreadable: "Your words",
    unseen: "Letters your examples skipped",
    steps: "Your note after your steps",
    same: "Same as before",
    mayaYes: "Maya got it back",
    mayaStuck: "Maya got stuck",
    read: (year: number) => `I read the note in ${year}`,
    held: (year: number) => `I couldn't read it in ${year}`,
    trying: (year: number) => `Trying ${year}`,
    change: "You changed it",
    history: "Who else had this idea",
    elsewhere: "Outside this room",
    finished: "You finished the note"
}

function list(items: readonly string[]): string {
    if (items.length < 2) return items.join("")
    return `${items.slice(0, -1).join(", ")} or ${items.at(-1)}`
}
