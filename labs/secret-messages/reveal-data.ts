import {
    alKindi,
    bellaso,
    caesar,
    oneTimePad,
    rossignol,
    scytale,
    trithemius,
    vigenere
} from "./history"

export type FamilyId =
    | "caesar"
    | "substitution"
    | "trithemius"
    | "bellaso"
    | "autokey"
    | "one-time-pad"
    | "transposition"
    | "homophonic"

export type RevealSpec = {
    readonly name: string
    readonly who: string
    readonly when: string
    readonly imageSrc: string
    readonly imageAlt: string
    readonly imageCredit: string
    /** The image's file page, which records its public-domain status. */
    readonly imageSource: string
    readonly artifactCaption: string
    readonly compareCaption: string
    readonly legacyText: string
    readonly legacyCaption: string
    readonly theirs: readonly string[]
    readonly quote?: {
        readonly text: string
        readonly citation: string
        readonly source: string
    }
}

export const revealSpecs: Readonly<Record<FamilyId, RevealSpec>> = {
    caesar: {
        name: "Caesar shift",
        who: caesar.by,
        when: caesar.when,
        imageSrc: "/images/secret-messages/suetonius-caesar.jpg",
        imageSource:
            "https://commons.wikimedia.org/wiki/File:Suetonius,_De_vita_Caesarum,_Berlin,_Ms._lat._fol._28.jpg",
        imageAlt: "A page from a manuscript of Suetonius's Lives of the Caesars",
        imageCredit:
            "Suetonius, De vita Caesarum (Berlin, Ms. lat. fol. 28) · Public domain via Wikimedia Commons",
        artifactCaption:
            "Suetonius recorded that Julius Caesar wrote dispatches by shifting each letter three places.",
        compareCaption:
            "Same idea as yours: every letter moves the same distance. Only the distance differs.",
        legacyText: "Only 25 possible keys",
        legacyCaption: "Anyone who suspects a shift can try all 25 by hand in a few minutes.",
        theirs: [
            "Shift every letter by 3",
            "A→D, B→E, C→F",
            `Suetonius, Divus Iulius 56.6 (${caesar.when})`
        ],
        quote: {
            text: "If anyone wishes to decipher these, and get at their meaning, he must substitute the fourth letter of the alphabet, namely D, for A, and so with the others.",
            citation: "Suetonius, Divus Iulius 56.6 (tr. J. C. Rolfe)",
            source: caesar.source
        }
    },
    substitution: {
        name: "Single-alphabet substitution",
        who: alKindi.by,
        when: alKindi.when,
        imageSrc: "/images/secret-messages/al-kindi.png",
        imageSource: "https://commons.wikimedia.org/wiki/File:Al-kindi_cryptographic.png",
        imageAlt: "First page of Al-Kindi's manuscript on deciphering cryptographic messages",
        imageCredit: "Al-Kindi, Treatise on Cryptanalysis · Public domain via Wikimedia Commons",
        artifactCaption:
            "In the 800s, Al-Kindi wrote the oldest surviving guide to breaking substitution by counting letters.",
        compareCaption:
            "Like yours, it gives each letter one fixed symbol. That’s exactly what letter counting attacks.",
        legacyText: "E is still the most common symbol",
        legacyCaption:
            "Each letter always becomes the same symbol, so English’s pattern of common and rare letters survives the scramble.",
        theirs: [
            "Fixed replacement per letter",
            "Same letter, same symbol, every time",
            `Analyzed by ${alKindi.by} (${alKindi.when})`
        ]
    },
    trithemius: {
        name: "Trithemius’s climbing shift",
        who: trithemius.by,
        when: String(trithemius.year),
        imageSrc: "/images/secret-messages/trithemius-1518.jpg",
        imageSource: "https://commons.wikimedia.org/wiki/File:Polygraphia_Title_Page.tif",
        imageAlt: "Title page of Johannes Trithemius's Polygraphiae libri sex",
        imageCredit:
            "Johannes Trithemius, Polygraphiae libri sex (1518) · Public domain via Wikimedia Commons",
        artifactCaption:
            "A book by Johannes Trithemius, printed in 1518, set out alphabets that each start one letter later than the last.",
        compareCaption:
            "Like yours, each letter moves one place further than the letter before it.",
        legacyText: "No secret word to remember",
        legacyCaption:
            "The whole pattern is in the instructions, so anyone who learns them can read along.",
        theirs: [
            "A new alphabet for each letter",
            "Each starts one letter later",
            `Polygraphiae libri sex (${trithemius.year})`
        ]
    },
    bellaso: {
        name: "Bellaso's repeating-key cipher",
        who: bellaso.by,
        when: String(bellaso.year),
        imageSrc: "/images/secret-messages/bellaso-1553.jpg",
        imageSource: "https://commons.wikimedia.org/wiki/File:Bellaso_1553.JPG",
        imageAlt: "Page from Giovan Battista Bellaso's 1553 book La cifra",
        imageCredit:
            "Giovan Battista Bellaso, La cifra (1553) · Public domain via Wikimedia Commons",
        artifactCaption:
            "In 1553, Bellaso published the repeating-keyword method that’s usually credited to Vigenère.",
        compareCaption:
            "Like yours, the keyword shifts each letter by a different amount, so one letter doesn’t always become the same symbol.",
        legacyText: "Unbroken until 1863",
        legacyCaption:
            "Then Kasiski measured the gaps between repeated chunks and worked out the keyword’s length.",
        theirs: [
            "Repeating keyword sets shifts",
            "Each letter gets a different shift",
            `La cifra, Venice (${bellaso.year})`
        ]
    },
    autokey: {
        name: "Plaintext autokey",
        who: vigenere.by,
        when: String(vigenere.year),
        imageSrc: "/images/secret-messages/vigenere-1586.jpg",
        imageSource:
            "https://commons.wikimedia.org/wiki/File:Trait%C3%A9_Des_Chiffres_Ou_Secr%C3%A8tes_Mani%C3%A8res_D%27%C3%89crire_Cover.jpg",
        imageAlt: "Title page of Blaise de Vigenère's 1586 Traicté des chiffres",
        imageCredit:
            "Blaise de Vigenère, Traicté des chiffres (1586) · Public domain via Wikimedia Commons",
        artifactCaption:
            "In 1586, the year of Mary's ciphered letters, Vigenère published the autokey cipher.",
        compareCaption:
            "Like yours, a short starting key is followed by the message itself, so the key never repeats.",
        legacyText: "The key never repeats",
        legacyCaption:
            "But guess the short starting key, and the rest of the message unrolls from it.",
        theirs: [
            "A short key to start",
            "Message letters continue it",
            `Traicté des chiffres (${vigenere.year})`
        ]
    },
    "one-time-pad": {
        name: "One-time pad",
        who: oneTimePad.by,
        when: oneTimePad.when,
        imageSrc: "/images/secret-messages/nsa-diana-otp.png",
        imageSource: "https://commons.wikimedia.org/wiki/File:NSA_DIANA_one_time_pad.tiff",
        imageAlt: "Declassified NSA DIANA one-time pad sheet",
        imageCredit: "Declassified NSA DIANA one-time pad · Public domain via Wikimedia Commons",
        artifactCaption:
            "In 1949 Claude Shannon proved that a truly random key, used once, reveals nothing about the message.",
        compareCaption:
            "Every letter gets its own random shift, and that key can never be used a second time.",
        legacyText: "Unbreakable, if the pad stays secret",
        legacyCaption:
            "Both sides need a copy of a key as long as the message, and getting it there unseen is the hard part.",
        theirs: [
            "Random key as long as the message",
            "Used once, never reused",
            `${oneTimePad.by}, ${oneTimePad.year}`
        ]
    },
    transposition: {
        name: "Columnar transposition",
        who: scytale.by,
        when: scytale.when,
        imageSrc: "/images/secret-messages/plutarch-lysander.jpg",
        imageSource:
            "https://commons.wikimedia.org/wiki/File:Plutarch,_Parallel_Lives,_Oxford,_MS._Canonici_Greek_93.jpg",
        imageAlt:
            "Medieval Greek manuscript of Plutarch's Parallel Lives (Oxford MS. Canonici Greek 93)",
        imageCredit:
            "Plutarch, Parallel Lives (Oxford, MS. Canonici Greek 93) · Public domain via Wikimedia Commons",
        artifactCaption:
            "Plutarch described Spartan commanders wrapping a leather strip around a wooden rod so letters aligned only on the matching width.",
        compareCaption: "Like yours, every letter stays the same. Only the order changes.",
        legacyText: "Letter counts look like English",
        legacyCaption:
            "Nothing was swapped, so counting finds ordinary English. The only secret left is how many columns you used.",
        theirs: [
            "Wrap strip around matching rod",
            "Read letters across aligned lines",
            `Plutarch, Life of Lysander 19 (${scytale.when})`
        ]
    },
    homophonic: {
        name: "Homophonic substitution",
        who: rossignol.by,
        when: rossignol.when,
        imageSrc: "/images/secret-messages/great-cipher.png",
        imageSource: "https://commons.wikimedia.org/wiki/File:Great_Cipher.png",
        imageAlt: "Portion of a French Great Cipher numbered code sheet used under Louis XIV",
        imageCredit:
            "French Great Cipher (Grand Chiffre) nomenclator · Public domain via Wikimedia Commons",
        artifactCaption:
            "For Louis XIV, the Rossignols built the Great Cipher—numbering frequent syllables and letters across many codes so no symbol towered over the rest.",
        compareCaption:
            "Like yours, common letters get several codes, so no single symbol stands out when counted.",
        legacyText: "Unread until the 1890s",
        legacyCaption:
            "Codebreakers struggled with it for two centuries before Commandant Étienne Bazeries finally cracked it.",
        theirs: [
            "Multiple codes for frequent letters",
            "No symbol shows up too often",
            `Grand Chiffre, ${rossignol.by} (${rossignol.when})`
        ]
    }
}
