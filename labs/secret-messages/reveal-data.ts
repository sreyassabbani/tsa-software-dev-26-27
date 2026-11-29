import { alKindi, bellaso, caesar, oneTimePad, rossignol, scytale, vigenere } from "./history"

export type FamilyId =
    | "caesar"
    | "substitution"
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
        compareCaption: "Any fixed shift works the same way—just a different offset.",
        legacyText: "One shift, one secret.",
        legacyCaption: "Simple to run by hand, and fast to break once an adversary knows to look.",
        theirs: [
            "Shift every letter by 3",
            "A→D, B→E, C→F",
            `Suetonius, Divus Iulius 56.6 (${caesar.when})`
        ]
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
            "Your cipher kept one symbol per letter—the exact pattern frequency counting attacks.",
        legacyText: "Counting beats scrambling.",
        legacyCaption:
            "As long as each plaintext letter keeps one symbol, the language's fingerprint remains.",
        theirs: [
            "Fixed replacement per letter",
            "Same letter always maps identically",
            `Analyzed by ${alKindi.by} (${alKindi.when})`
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
            "In 1553, Bellaso published a repeating keyword method—often misattributed to Vigenère.",
        compareCaption:
            "Repeating a keyword rotates alphabets per position, hiding single-letter counts.",
        legacyText: "Unbroken for 300 years.",
        legacyCaption:
            "Repeating keys held until Kasiski (1863) measured distances between repeated chunks.",
        theirs: [
            "Repeating keyword sets shifts",
            "Reciprocal alphabets",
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
            "Using the message itself after a short primer stops the key from repeating.",
        legacyText: "No repeating period.",
        legacyCaption:
            "Still, guessing the short primer lets an attacker unroll the rest of the message.",
        theirs: [
            "Primer starts the key",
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
            "Claude Shannon proved in 1949 that a truly random key used once reveals zero information.",
        compareCaption:
            "Every letter gets its own random shift, and that key can never be used a second time.",
        legacyText: "Unbreakable—with a catch.",
        legacyCaption:
            "Both sides must share a pad as long as the message without anyone intercepting it.",
        theirs: [
            "Random key = message length",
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
        compareCaption:
            "Your rule left every letter unchanged and reordered positions into columns of fixed width.",
        legacyText: "Same letters, new order.",
        legacyCaption:
            "Frequency counts stay identical to English, so only the column width separates the ciphertext from plain reading.",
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
            "Giving common letters like E multiple two-digit codes hides English letter spikes from frequency counters.",
        legacyText: "Unread for two centuries.",
        legacyCaption:
            "Variants of the Great Cipher baffled analysts from the 1600s until Commandant Bazeries cracked them in the 1890s.",
        theirs: [
            "Multiple codes for frequent letters",
            "Flatten letter count peaks",
            `Grand Chiffre, ${rossignol.by} (${rossignol.when})`
        ]
    }
}
