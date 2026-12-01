/**
 * Primary sources for every date, name and fact in Torn QR Codes.
 */

/**
 * Single-bit noise on the line, the first thing the adversary tries. The year is
 * the lab's first era, not a claim about one machine: Hamming (1950) is the
 * source for single errors halting Bell Labs' relay computers in the 1940s.
 */
export const modelV = {
    by: "Noise on the line",
    year: 1947,
    when: "the 1940s",
    source: "https://doi.org/10.1002/j.1538-7305.1950.tb00463.x",
    label: "Hamming (1950), Bell System Technical Journal 29(2), pp. 147–160"
} as const

/**
 * Two bits flipping at once: the lab's second era, the year the two-error
 * correcting code was published. `by` names what happens, never that code.
 */
export const bigSmudge = {
    by: "A bigger smudge",
    year: 1960,
    when: "1960",
    source: "https://doi.org/10.1137/0108018",
    label: "Reed & Solomon (1960), J. SIAM 8(2), pp. 300–304"
} as const

export const hamming = {
    by: "Richard W. Hamming",
    year: 1950,
    when: "1950",
    source: "https://doi.org/10.1002/j.1538-7305.1950.tb00463.x",
    label: "Hamming (1950), Bell System Technical Journal 29(2), pp. 147–160"
} as const

/** The groups in Hamming's seven-position example, expressed as message positions 1–4. */
export const hammingPaperGroups = [
    [1, 2, 4],
    [1, 3, 4],
    [2, 3, 4]
] as const

export const reedSolomon = {
    by: "Irving S. Reed and Gustave Solomon",
    year: 1960,
    when: "1960",
    source: "https://doi.org/10.1137/0108018",
    label: "Reed & Solomon (1960), J. SIAM 8(2), pp. 300–304"
} as const

export const qrCode = {
    by: "Denso Wave",
    year: 1994,
    when: "1994",
    source: "https://www.qrcode.com/en/history/",
    /** The standard's date and the recovery levels come from this second page. */
    standardSource: "https://www.qrcode.com/en/about/standards.html",
    recoverySource: "https://www.qrcode.com/en/about/error_correction.html",
    label: "Denso Wave announced QR Code in 1994; ISO/IEC 18004 was approved in June 2000, with error correction levels L/M/Q/H restoring about 7%–30% of codewords (qrcode.com history and standards pages). Reed–Solomon: Reed & Solomon (1960), J. SIAM 8(2), pp. 300–304"
} as const

export const cardTrick = {
    by: "Two-dimensional parity checks",
    year: 1950,
    when: "1950",
    source: hamming.source,
    /** The card-flip version students can try by hand. */
    activitySource: "https://classic.csunplugged.org/activities/error-detection/",
    label: "Row-and-column parity: Hamming (1950) for the code; CS Unplugged, Error Detection, for the card trick"
} as const
