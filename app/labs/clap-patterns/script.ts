export const circle = {
    label: "Beats in a circle",
    beat: (number: number) => `Beat ${number}`,
    clap: "Clap",
    rest: "Rest",
    play: "Listen",
    stop: "Stop",
    soundOn: "Sound on",
    soundOff: "Muted",
    firstStretch: "First stretch",
    secondStretch: "Second stretch"
} as const
export const opening = {
    title: "Space out three claps",
    body: "Tap three beats on this eight-beat loop so they sound steady and even.",
    count: (placed: number) =>
        placed === 3
            ? "3 of 3 claps placed — tap Listen to hear them."
            : `${placed} of 3 claps placed.`,
    next: "How would I explain this for any loop?"
} as const
export const writing = {
    title: "Your eight-beat loop is above",
    body: "Now write steps a friend can follow for any number of beats and claps.",
    placeholder: "Explain how your friend picks which beats get claps…",
    preview: "Here is what your steps play on eight beats and three claps:",
    hint: "What would your friend do on beat 1?",
    readBack: "Show me where the claps land",
    readBackTitle: "Here's what your steps do",
    readBackSnag: "I followed your steps on an eight-beat loop.",
    byHand: "I'd rather build it step by step",
    wordsInstead: "Write in words instead",
    tryLoops: "Yes. Do they stay even on bigger loops?",
    change: "No, let me change my steps",
    ambiguity: "Your words could mean two things",
    couldNotRead: "I couldn't turn that into clap steps yet.",
    offline: "New sentences need the internet — edit or build it step by step.",
    noModel: "I can't read new sentences here right now.",
    namedMethod: "Describe how to place the claps in your own words."
} as const
export const editor = {
    way: "How should beats be picked?",
    choose: "Choose…",
    stride: "Clap every few beats",
    gaps: "Repeat spaces between claps",
    counter: "Keep a running tally",
    rounded: "Split the loop evenly",
    pair: "Pair claps and rests in rounds",
    firstBeat: "First clap on beat (1–16)",
    everyBeats: "Clap every how many beats?",
    gapList: "Spaces between claps (e.g. 3, 3, 2)",
    startTally: "Starting tally",
    addEachBeat: "Add on each beat",
    clapAt: "Clap when tally reaches",
    takeAway: "Subtract after clapping",
    clapCount: "Number of claps",
    beatCount: "Number of beats",
    rounding: "Round each position",
    down: "Down",
    nearest: "Nearest",
    up: "Up",
    shiftBy: "Skip beats before starting",
    rounds: "Rounds to run",
    submit: "Show me what these steps do"
} as const
export const snag = {
    title: "To find out, I tried other loop sizes",
    line: "These two stretches have different numbers of claps.",
    held: "Across every loop I tried, nothing clumps.",
    broke: (beats: number, claps: number) =>
        `Wait — on ${beats} beats and ${claps} claps, they clump.`,
    more: "Do they still hold on 13 beats and 5 claps?",
    reveal: "Keep my steps. Who thought of this first?",
    first: "First stretch",
    second: "Second stretch",
    check1965: "Try eight beats and three claps",
    check2003: "Try thirteen beats and five claps",
    earlier: "Before",
    now: "Now"
} as const
export const reveal = {
    title: "You're not the first to find this",
    body: "Your claps match ideas from music, timing machines, and computer graphics.",
    relatedTitle: "Here's how others solved the same problem",
    relatedBody:
        "Your steps clump on larger loops, where Bjorklund and Toussaint kept every stretch within one clap.",
    accelerator: "Bjorklund · 2003",
    music: "Toussaint · 2005 · Cuban tresillo",
    graphics: "Bresenham · 1965"
} as const
export const life = {
    title: "Here's where this shows up in real life",
    body: "Here are three places steady spacing turns up — music, accelerators, and pixel lines.",
    yours: "What your steps play",
    cited: "The real rhythm",
    branches: {
        tresillo: "Cuban tresillo · 3 claps in 8 beats",
        cinquillo: "Cuban cinquillo · 5 claps in 8 beats",
        "bossa-nova": "Bossa-nova · 5 claps in 16 beats",
        accelerator: "Accelerator gate timing · 5 pulses in 13 cycles",
        graphics: "Pixel line · 3 steps up across 8 columns"
    },
    rhythms: "Traditional rhythms",
    accelerator: "Accelerator · 13 beats, 5 claps",
    graphics: "Graphics · 8 beats, 3 claps"
} as const
export const folds = {
    opening: "Your claps",
    writing: "Your words",
    reading: "Your clap pattern",
    snag: "Other loop sizes",
    reveal: "Who thought of this first",
    life: "Real-world examples"
} as const
