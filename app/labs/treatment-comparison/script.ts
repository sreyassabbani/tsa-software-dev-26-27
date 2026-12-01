export const opening = {
    title: "Split eight sample people",
    body: "Some people feel better after a new treatment — split these eight before seeing scores.",
    disclaimer: "Simulated sample data only, not health advice.",
    usual: "Usual care",
    treatment: "New treatment",
    unassigned: "Not yet placed",
    average: "Sample average",
    score: "Sample score"
} as const

export const reading = {
    title: "Here's what your steps do",
    body: "Here is who your steps place in each group on eight sample people.",
    ambiguity: "Your words could mean two things",
    couldNotRead: "I couldn't follow those steps.",
    offline: "New sentences need the internet — edit or build steps by hand.",
    noModel: "I can't read new sentences here right now.",
    namedMethod: "Describe who goes in each group in your own words.",
    hint: "How will you pick who gets Usual care or New treatment?"
} as const
export const snag = {
    title: "To find out, I tried other sample people",
    body: "No — on this sample, your groups give lopsided averages.",
    matched: "Yes — on this sample, your groups match the true difference.",
    matchedCheck: "Matches true difference",
    wrongCheck: "Misses true difference",
    nullEffect: "Sample difference is +6 even when both treatments score the same.",
    alternating: "Changing arrival order swaps who gets placed in each group.",
    reversal: "Sample difference is −5 even though the true effect is positive.",
    shuffle: "One shuffle gives these sample groups.",
    rerun: "Sample tests so far",
    group: "Group",
    average: "Sample average",
    difference: "Measured difference"
} as const
export const reveal = {
    title: "You're not the first to face this",
    body: "Long before you, others worked out how to compare treatments and crops fairly.",
    fisher: "Fisher's 1925 Example 45 describes crop plots.",
    mrc: "The MRC's 1948 report describes a treatment comparison.",
    lind: "Lind described a scurvy comparison in 1753."
} as const
export const life = {
    title: "Here's where this shows up in real life",
    body: "Here's one — sample crop plots get split the exact same way.",
    pagesBody: "And here's another — testing a new banner on web visitors works the same way.",
    crops: "Sample crop plots",
    pages: "Sample bibliography web pages",
    cropGroups: { usual: "Standard plots", treatment: "New-seed plots" },
    pageGroups: { usual: "Current page", treatment: "New banner" }
} as const
export const folds = {
    opening: "Your sample groups",
    writing: "Your words",
    reading: "Who your steps picked",
    snag: "Other sample tests",
    rerun: "Earlier sample tests",
    reveal: "Who tried this first",
    life: "Real-world examples"
} as const
export const controls = {
    write: "How would you explain this for any eight people?",
    placeholder: "Explain who goes in Usual care or New treatment…",
    read: "Show me who gets picked",
    hand: "Build steps by hand instead",
    try: "Yes. Would these steps always be fair?",
    change: "No, let me change my steps",
    next: "Try another sample group",
    history: "Keep my steps. Who thought of this first?",
    crops: "Show me where this shows up in real life",
    pages: "Show me another real-world case",
    steps: (count: number) => `Your steps · ${count}`,
    trueDifference: "Modeled true difference",
    category: "Starting wait",
    invalid: "These steps do not put four people in each group.",
    done: "That's every sample group tested.",
    source: "Source"
} as const
