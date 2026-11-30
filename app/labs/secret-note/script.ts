/**
 * Every string the secret-note lab shows, in the order a learner meets them.
 * Taken word for word from docs/software-dev/secret-script.md. Where a card ran
 * past the text budget, the longer sentence sits behind a tap instead of being
 * reworded. Lines the script doesn't give (folded rows, labels) are marked.
 */
import type { NotACipher } from "@/engine/translation"
import type { DetailKey } from "@/labs/secret-messages/details"

const quoted = (words: string) => `“${words}”`

export const note = {
    title: "Get this note to Maya.",
    subtitle: "Dad will read anything.",
    snag: "Dad has never met a folded note he didn't open.",
    sample: "Sample note",
    /** Not in the script: the tap that unfolds the note. */
    open: "Unfold the note",
    text: "The birthday card is in the hall closet on the shelf above the shoes, inside the bag with the spare wrapping paper. Can you get it when Dad goes to put the kettle on? Ask everyone to sign the inside and leave the front blank so Leo has room to draw. There is a blue pen in the kitchen drawer by the tea towels. Put the card back in the bag when you are done. I will bring it out with the cake after we clear the plates.",
    prompt: "How would you scramble it so only Maya can read it?",
    box: "What would you tell Maya?",
    submit: "What would that do to my note?",
    byHand: "Can I show you by hand?",
    nudge: "Start small. What would you do to one letter?"
}

export const reading = {
    working: "I'm turning your words into steps.",
    /** Not in the script: lets a slow reading be abandoned. */
    stop: "Stop"
}

export const hand = {
    first: "Yes. Scramble these first few words the way you'd want Maya to get them.",
    given: "Words from your note",
    becomes: "Your scrambled words",
    submit: note.submit,
    another: "Can I add another example?",
    words: "Can I explain it in words instead?",
    anotherOpening: "Yes. Give me another pair of words to compare.",
    pairGiven: "Words you start with",
    pairBecomes: "Your scrambled words",
    /** Not in the script: takes an added pair away again. */
    removePair: "Remove",
    needsMore: (words: string) =>
        `I can follow what you did to ${quoted(words)}. I need one more word to tell what you'd do next.`,
    mismatch: (words: string) =>
        `I couldn't find steps that do that to ${quoted(words)}. Can you show me the change on another word?`,
    unseen: (letters: readonly string[]) =>
        `Your examples didn't show what happens to ${letters.join(", ")}. What should those become?`,
    unseenLabel: (letter: string) => `What ${letter} becomes`,
    useLetters: "Use the letters I put in",
    leaveLetters: "Leave them as they are",
    toWords: "Yes. Tell me what you did to those words, the way you'd tell Maya."
}

export const detail = {
    opening: (sentence: string) => `I can start from ${quoted(sentence)}.`,
    need: "There's one thing I need to know before I can try it.",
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
    box: "What you'd tell Maya",
    submit: "What does it do with that added?"
}

export const compare = {
    opening: (count: number, from: "words" | "hand") =>
        `I found ${count} ways to make sense of your ${from === "words" ? "sentence" : "example"}.`,
    each: "Here's what each does to your note.",
    /** The script's short descriptions aren't written by the engine, so ways are numbered. */
    way: (n: number) => `Way ${n}`,
    meant: (n: number) => `I meant way ${n}`,
    changeWords: "Can I change what I wrote?",
    oneMore: "Can I show you one more word?",
    edited: "Yes. Here's what you wrote.",
    next: "Yes. Here's the next word from your note."
}

export const unreadable = {
    namedMethod: "I have the name. What would Maya do with a pencil and the note?",
    notACipher: {
        hiding: "I can try changes to the letters on the note. What would you put on it for Maya to read?",
        "code-words":
            "I can change letters here. Your idea gives a whole word a different meaning.",
        other: undefined
    } satisfies Record<NotACipher, string | undefined>,
    unsupported: (sentence: string) =>
        `I couldn't turn ${quoted(sentence)} into steps I can try. Could you show me what you'd write for the first few words?`,
    offline:
        "I can't work out new sentences while this device is offline. You can still show me how you'd scramble a few words.",
    unavailable:
        "I couldn't work out that sentence just now. You can try it again or show me a few words by hand.",
    retry: "Can you try these words again?",
    byHand: note.byHand,
    box: note.box
}

export const steps = {
    opening: "Here's your note after your steps.",
    start: "Your note",
    step: (n: number) => `Step ${n}`,
    gets: "What Maya gets",
    whole: "See the whole note",
    maya: "Can Maya get my note back?",
    change: "Can I change what I wrote?"
}

export const maya = {
    yes: "Yes.",
    /** Not in the script: labels the two rows of the undo. */
    sees: "What Maya gets",
    undoes: "After she undoes your steps",
    stuck: (step: number, symbol: string, original: string, could: readonly string[]) =>
        `Maya gets stuck at step ${step}. She sees ${symbol} where you wrote ${original}. It could stand for ${list(could)}.`,
    before: "Before this step",
    after: "What Maya sees",
    someoneElse: "Could someone else read it?",
    again: "Can you try the same things again?",
    change: "Can I change how I scramble it?"
}

export type Era = 1586 | 1863 | 1883 | 1922 | 1925

/** Snag's opening for each year, then the sourced line behind a tap. */
export const years: Record<Era, { speech: string; known: string; sources: readonly Link[] }> = {
    1586: {
        speech: "My turn. It's 1586, and I've got the scrambled note.",
        known: "I can count the symbols the way Al-Kindi described in the 800s. I can also try taking out extra letters, as Thomas Phelippes did in 1586.",
        sources: [
            {
                label: "Al-Kindi's manuscript and edition",
                url: "https://catalogue.bnf.fr/ark:/12148/cb46585841t"
            },
            {
                label: "Thomas Phelippes, The National Archives",
                url: "https://www.nationalarchives.gov.uk/education/resources/baffled-cipher/"
            }
        ]
    },
    1863: {
        speech: "I'll try that same note again.",
        known: "In 1863, Friedrich Kasiski published a way to use the gaps between repeated chunks of letters.",
        sources: [
            { label: "Kasiski's book", url: "https://books.google.com/books?id=fB5dAAAAcAAJ" }
        ]
    },
    1883: {
        speech: "This time I've got a copy of your instructions.",
        known: "In 1883, Auguste Kerckhoffs wrote that a message should stay safe even if the other side knows how you scrambled it. If your instructions use a separate secret, Maya still keeps it.",
        sources: [
            {
                label: "Kerckhoffs, La cryptographie militaire",
                url: "https://www.petitcolas.net/kerckhoffs/"
            }
        ]
    },
    1922: {
        speech: "I still have your instructions.",
        known: "This time I can also compare sets of letter counts, using a method William F. Friedman published in 1922.",
        sources: [
            {
                label: "Friedman, Riverbank Publication 22",
                url: "https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/publications/folder_233/41761039080018.pdf"
            }
        ]
    },
    1925: {
        speech: "I'll try once more with your instructions.",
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
    /** Not in the script: the tap that opens the sourced line. */
    known: (year: number) => `What I know in ${year}`,
    read: "I read your note. Here's what gave it away.",
    counting: (symbol: string, count: number, guess: string) =>
        `I counted ${symbol} ${count} times. I tried reading it as ${guess}.`,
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
    kept: "I'll keep this try here. If you change how you scramble the note, I'll try the same thing again.",
    change: maya.change,
    who: "Who else had this idea?",
    next: (year: number) => `Could you read it in ${year}?`,
    /** Not in the script: labels for the evidence. */
    had: "The instructions I had",
    got: "What I read",
    tried: "What I tried",
    counted: "Most common symbols in your note",
    removed: "Letters I took out"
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
    opening: "Yes. Here's what you told Maya.",
    body: "You can change it and see what happens to the same note.",
    submit: "What does my change do to the note?",
    same: "These words scramble the note the same way as before.",
    again: "Can I change it again?"
}

export const retry = {
    opening: "I tried the same things on your new version.",
    changed: "Here's what changed.",
    tried: "What I tried before",
    before: "The note before",
    now: "The note now",
    readIt: "Read it",
    couldNot: "Couldn't read it",
    everything: "Everything I had",
    still: (what: string) => `I could still read it by ${what.toLowerCase()}.`,
    other: "That old clue was gone. I found a different one in the new note.",
    failNext: "I couldn't read it this time.",
    failLast: "I couldn't read this version with the things I tried."
}

export const history = {
    exact: "I found someone who did that too.",
    you: "What you wrote",
    youHand: "What you showed me",
    none: (words: string) =>
        `I don't have a close match for ${quoted(words)}. Here's what I can tell from your note.`,
    /** Not in the script: the one sentence after "Here's what I can tell". */
    noneRead: (year: number) => `I could read it in ${year}.`,
    noneHeld: (year: number) => `Maya can undo it, and I couldn't read it by ${year}.`,
    noneStuck: "Maya can't undo every letter of it.",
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
    /** Shown instead of a passage: the first rows of an original table. */
    readonly table?: { readonly heading: string; readonly rows: readonly string[] }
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
        say: "Julius Caesar moved every letter the same distance, just as you did. He moved them three places.",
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
        table: {
            heading: "recta transpositionis tabula",
            rows: ["BCDEFGHIJKLM…", "CDEFGHIJKLMN…", "DEFGHIJKLMNO…"]
        },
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
    opening: "Here's one.",
    geocache: {
        body: "On the Geocaching website, a hint can stay scrambled until a finder asks to read it.",
        more: "Each letter moves the same distance, as in your note. The site's distance is 13 places.",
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
    readBack: (words: string) => `Yes. I undid your steps and got ${quoted(words)}.`,
    none: "I don't have a real example that does quite what your note does.",
    tls: {
        body: "Here's a place with the same problem.",
        more: "When your browser connects to a site using TLS, they can agree on fresh secrets so they can read what they send each other and someone watching the traffic can't.",
        source: {
            label: "RFC 8446, §§ 1–2",
            url: "https://www.rfc-editor.org/rfc/rfc8446#section-2"
        }
    },
    /** Not in the script: the tap that opens the longer lines. */
    how: "How it matches",
    restart: "Can I try a different question?"
}

/** Folded cards, one line each. Not in the script beyond "I read the note in {year}". */
export const folded = {
    title: (count: number) => `So far · ${count}`,
    note: note.title,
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
    elsewhere: "Outside this room"
}

function list(items: readonly string[]): string {
    if (items.length < 2) return items.join("")
    return `${items.slice(0, -1).join(", ")} or ${items.at(-1)}`
}
