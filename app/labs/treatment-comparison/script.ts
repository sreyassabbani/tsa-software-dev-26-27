export const opening = {
    title: "Two trays",
    body: "Place four sample people in each tray.",
    disclaimer: "These people and scores are sample data, not health advice.",
    usual: "Usual care",
    treatment: "New treatment",
    unassigned: "Not yet placed",
    average: "Sample average",
    score: "Sample score"
} as const

export const reading = {
    title: "Here's what I heard",
    body: "These steps describe where each person goes.",
    ambiguity: "Which did you mean?",
    couldNotRead: "I couldn't follow those steps.",
    hint: "What happens to each person?"
} as const
export const snag = {
    title: "Here's what happened",
    body: "These sample groups give different averages.",
    matched: "These sample groups match the modeled difference.",
    nullEffect: "The sample difference is +6, though both treatments score equally.",
    alternating: "Changing arrival order changes the sample groups.",
    reversal: "The sample difference is −5, despite a positive modeled effect.",
    shuffle: "One shuffle gives these sample groups.",
    rerun: "Earlier sample groups",
    group: "Group",
    average: "Sample average",
    difference: "Sample difference"
} as const
export const reveal = {
    title: "Your steps and theirs",
    body: "People have compared treatments and crops in different ways.",
    fisher: "Fisher's 1925 Example 45 describes crop plots.",
    mrc: "The MRC's 1948 report describes a treatment comparison.",
    lind: "Lind described a scurvy comparison in 1753."
} as const
export const life = {
    title: "Where else could this work?",
    body: "Your steps can also assign sample plots or web pages.",
    crops: "Sample crop plots",
    pages: "Sample bibliography web pages",
    cropGroups: { usual: "Standard plots", treatment: "New-seed plots" },
    pageGroups: { usual: "Current page", treatment: "New banner" }
} as const
export const folds = {
    opening: "Your groups",
    writing: "Your words",
    reading: "What Snag heard",
    snag: "Sample groups",
    rerun: "Earlier groups",
    reveal: "People before you",
    life: "Somewhere else"
} as const
export const controls = {
    write: "How will you place each person?",
    placeholder: "Describe your steps",
    read: "Did I explain it?",
    hand: "Build steps by hand",
    try: "Try these steps",
    change: "Change my steps",
    next: "What else happens?",
    history: "Who else tried this?",
    crops: "Show me the plots",
    pages: "Show me the web pages",
    steps: (count: number) => `Your steps (${count})`,
    trueDifference: "Modeled true difference",
    category: "Starting category",
    invalid: "These steps do not make equal groups.",
    done: "Here is your result.",
    source: "Source"
} as const
