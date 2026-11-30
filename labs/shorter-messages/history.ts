/**
 * Primary sources for Shorter Messages.
 */

export const morseVail = {
    by: "Samuel Morse and Alfred Vail",
    year: 1844,
    when: "1844",
    source: "https://www.loc.gov/collections/samuel-morse-papers/",
    label: "Morse & Vail (1844), telegraph code with the shortest symbols for the most common letters"
} as const

export const sardinasPatterson = {
    by: "August Sardinas and George Patterson",
    year: 1953,
    when: "1953",
    source: "https://ieeexplore.ieee.org/document/6770490",
    label: "Sardinas & Patterson (1953), IRE Convention Record, Part 8, pp. 104–108"
} as const

export const huffman = {
    by: "David A. Huffman",
    year: 1952,
    when: "1952",
    source: "https://doi.org/10.1109/JRPROC.1952.273898",
    label: "Huffman (1952), Proc. IRE 40(9), pp. 1098–1101"
} as const

export const deflate = {
    by: "L. Peter Deutsch (RFC 1951)",
    year: 1996,
    when: "1996",
    source: "https://www.rfc-editor.org/rfc/rfc1951",
    label: "DEFLATE Compressed Data Format (RFC 1951) — used in ZIP, PNG, and gzip"
} as const

/**
 * The adversary's length comparison. It is dated by the paper that proved the limit, but on
 * screen it carries no inventor's name: Huffman's code is the learner's method to find.
 */
export const bitLimit = {
    by: "the fewest bits any letter code can use",
    year: 1952,
    when: "proved 1952",
    source: huffman.source,
    label: "Optimality result in Huffman (1952), Proc. IRE 40(9), pp. 1098–1101"
} as const

export const ascii = {
    by: "USA Standard Code for Information Interchange (ASCII)",
    year: 1968,
    when: "1968",
    source: "https://www.rfc-editor.org/rfc/rfc20",
    label: "RFC 20 (1969), ASCII format for network interchange: the 7-bit code of USAS X3.4-1968"
} as const

export const kraft = {
    by: "Leon G. Kraft",
    year: 1949,
    when: "1949",
    source: "https://dspace.mit.edu/handle/1721.1/12390",
    label: "Kraft (1949), MIT master's thesis on coding amplitude-modulated pulses"
} as const
