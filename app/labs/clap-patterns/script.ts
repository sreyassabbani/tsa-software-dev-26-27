export const circle = {
    label: "Beats in a circle",
    beat: (number: number) => `Beat ${number}`,
    clap: "Clap",
    rest: "Rest",
    play: "Listen",
    stop: "Stop"
} as const
export const opening = {
    title: "Make three claps fit",
    body: "Your friends have eight beats to share three claps.",
    next: "How can I repeat this?"
} as const
export const writing = {
    title: "Tell a friend what to do",
    body: "Write how to place claps for any count.",
    preview: "On eight beats, your steps clap here:",
    hint: "What should your friend do first?",
    readBack: "Did I get that right?",
    ambiguity: "Which did you mean?",
    couldNotRead: "I couldn't follow that yet."
} as const
export const snag = {
    title: "Here's what I found",
    line: "These stretches have different numbers of claps.",
    first: "First stretch",
    second: "Second stretch",
    check1965: "Try eight beats and three claps",
    check2003: "Try thirteen beats and five claps",
    earlier: "Before",
    now: "Now"
} as const
export const reveal = {
    title: "You found the even spread",
    body: "Your claps match across music, machines, and pictures.",
    relatedTitle: "Others tried the same problem",
    relatedBody:
        "Your steps clump on larger counts, where Bjorklund and Toussaint kept every stretch balanced.",
    accelerator: "Bjorklund · 2003",
    music: "Toussaint · 2005 · Cuban tresillo",
    graphics: "Bresenham · 1965"
} as const
export const life = {
    title: "Here's where claps show up",
    body: "Try your idea with rhythms, an accelerator, or a line.",
    yours: "Your steps",
    cited: "Cited rhythm",
    branches: {
        tresillo: "Cuban tresillo · 8 beats, 3 claps",
        cinquillo: "Cuban cinquillo · 8 beats, 5 claps",
        "bossa-nova": "Bossa-nova pattern · 16 beats, 5 claps",
        accelerator: "Accelerator · 13 beats, 5 claps",
        graphics: "Graphics · 8 beats, 3 claps"
    },
    rhythms: "Traditional rhythms",
    accelerator: "Accelerator · 13 beats, 5 claps",
    graphics: "Graphics · 8 beats, 3 claps"
} as const
export const folds = {
    opening: "Your claps",
    writing: "Your words",
    reading: "Your meaning",
    snag: "What Snag found",
    reveal: "People before you",
    life: "Somewhere else"
} as const
