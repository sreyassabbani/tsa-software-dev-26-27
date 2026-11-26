// Al-Kindi, Treatise on Cryptanalysis (manuscript opening and a catalogue of the edited text).
// verify: the date of composition is only known to the century. 899 is the era cutoff.
export const alKindi = {
    by: "Al-Kindi",
    year: 899,
    when: "the 800s",
    source: "https://commons.wikimedia.org/wiki/File:Al-kindi_cryptographic.png",
    edition: "https://catalogue.bnf.fr/ark:/12148/cb46585841t"
} as const

export const kasiski = {
    by: "Friedrich Kasiski",
    year: 1863,
    when: "1863",
    source: "https://books.google.com/books?id=fB5dAAAAcAAJ" // Die Geheimschriften und die Dechiffrir-Kunst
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
