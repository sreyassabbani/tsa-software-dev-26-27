// Al-Kindi, Treatise on Cryptanalysis (manuscript opening and a catalogue of the edited text).
// The treatise is undated. His approximate death year bounds its composition.
export const alKindi = {
    by: "Al-Kindi",
    year: 873,
    when: "the 800s",
    source: "https://commons.wikimedia.org/wiki/File:Al-kindi_cryptographic.png",
    edition: "https://catalogue.bnf.fr/ark:/12148/cb46585841t",
    dating: "https://www.scribd.com/document/51366232/Arabic-Origins-of-Cryptology-Vol-1"
} as const

export const kasiski = {
    by: "Friedrich Kasiski",
    year: 1863,
    when: "1863",
    source: "https://books.google.com/books?id=fB5dAAAAcAAJ" // Die Geheimschriften und die Dechiffrir-Kunst
} as const

// Cours de cryptographie, chapter VI, pp. 84–89. Givierge credits Commandant Bassières.
export const givierge = {
    by: "Marcel Givierge",
    year: 1925,
    source: "https://cnum.cnam.fr/PDF/cnum_8Y88.pdf#page=96"
} as const

// Polygraphiae libri sex, printed 1518. Its "recta transpositionis tabula" writes A as B in the
// first alphabet, as C in the second, as D in the third, and so on.
// Scan of the Wellcome Library copy: https://archive.org/details/b33552137
export const trithemius = {
    by: "Johannes Trithemius",
    year: 1518,
    source: "https://archive.org/details/b33552137"
} as const

// "La cryptographie militaire", Journal des sciences militaires, January and February 1883:
// a system should stay safe even when the enemy has it.
export const kerckhoffs = {
    by: "Auguste Kerckhoffs",
    year: 1883,
    source: "https://www.petitcolas.net/kerckhoffs/",
    // Course notes crediting the 1883 paper with "symmetry of position": using known
    // slides between a cipher's alphabets to count their letters together.
    symmetry: "http://www.cryptogram.org/downloads/LANAKI%20Crypto%20Lessons/LESSON7.pdf"
} as const

// Riverbank Publication 22, "The Index of Coincidence and Its Applications in
// Cryptography" (1922; some accounts date the writing to 1920, so the later year is used).
export const friedman = {
    by: "William F. Friedman",
    year: 1922,
    source: "https://www.nsa.gov/portals/75/documents/news-features/declassified-documents/friedman-documents/publications/folder_233/41761039080018.pdf"
} as const

export const bellaso = {
    by: "Giovan Battista Bellaso",
    year: 1553,
    source: "https://commons.wikimedia.org/wiki/File:Bellaso_1553.JPG", // La cifra, the 1553 edition
    // This lab uses rotations for the repeating key idea commonly called “Vigenère.”
    // Bellaso published reciprocal alphabets. An earlier 1552 leaflet has also been recovered.
    research: "https://doi.org/10.1080/01611194.2019.1596181"
} as const

export const vigenere = {
    by: "Blaise de Vigenère",
    year: 1586,
    source: "https://hdl.handle.net/2268.1/9711" // Traicté des chiffres, ff. 46r–49v
} as const

export const caesar = {
    by: "Julius Caesar",
    // Suetonius, Julius 56.6 (written c. AD 120), records Caesar's use. Caesar died
    // in 44 BC, so that bounds the date; the card must name Caesar's time, not the account's.
    year: -44,
    when: "before 44 BC",
    source: "https://lexundria.com/suet_jul/56.6/r"
} as const

export const oneTimePad = {
    by: "Claude Shannon",
    year: 1949,
    when: "perfect secrecy proved in 1949",
    // Communication Theory of Secrecy Systems, §10. This dates the proof.
    source: "https://doi.org/10.1002/j.1538-7305.1949.tb00928.x"
} as const

// The National Archives, cipher key used by Mary Queen of Scots, SP 53/22 f.1.
export const openingEra = {
    year: 1586,
    source: "https://www.nationalarchives.gov.uk/education/teaching-resources/elizabeth-i-monarchy-part-two/"
} as const

// Plutarch, Life of Lysander 19.5–7: Spartan officials wrapped a leather strip
// around a scytale cylinder of matching width; Battle of Aegospotami / Lysander dates to c. 404 BC.
export const scytale = {
    by: "Spartan ephors",
    year: -404,
    when: "c. 404 BC",
    source: "https://www.perseus.tufts.edu/hopper/text?doc=Perseus%3Atext%3A2008.01.0047%3Achapter%3D19%3Asection%3D5"
} as const

// Thomas Phelippes stripped Mary Queen of Scots' nulls in 1586 (TNA SP 53/18, Babington Plot).
export const phelippes = {
    by: "Thomas Phelippes",
    year: 1586,
    when: "1586",
    source: "https://www.nationalarchives.gov.uk/education/resources/baffled-cipher/"
} as const

// Antoine Rossignol (with son Bonaventure) designed the Great Cipher for Louis XIII & XIV.
export const rossignol = {
    by: "Antoine & Bonaventure Rossignol",
    year: 1626,
    when: "1600s",
    source: "https://commons.wikimedia.org/wiki/File:Great_Cipher.png"
} as const

// Standards cited in the closing "Where it runs today" screen.
export const modernTls = {
    tls13: {
        label: "RFC 8446 (TLS 1.3)",
        source: "https://www.rfc-editor.org/rfc/rfc8446"
    },
    aes: {
        label: "FIPS 197 (AES)",
        source: "https://doi.org/10.6028/NIST.FIPS.197-upd1"
    },
    keyExchange: {
        label: "Diffie & Hellman, 1976",
        source: "https://doi.org/10.1109/TIT.1976.1055638"
    }
} as const
