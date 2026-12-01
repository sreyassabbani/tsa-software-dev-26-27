import type { RankDetailKey, RankRule } from "@/labs/ranking-web"

export const problem = {
    title: "Which page should show up first?",
    introduction: "Lots of pages match your search, and some link to each other.",
    gutAsk: "Quick: which page would you put on top?",
    gutAck: (page: string) => `You guessed ${page}—now test how a search should decide.`,
    tapHint: "Tap any page above to see who links to it.",
    prompt: "How should a search pick the top page?",
    label: "Say how you’d decide, so anyone could follow it",
    submit: "Show me what that does",
    byHand: "I’d rather build it step by step"
}

export const reading = {
    working: "Turning your words into steps…",
    missing: "One thing your sentence doesn’t say:",
    questions: {
        "how-to-score": "What makes a page rank higher than another here?",
        "link-weight": "Should every incoming link count equally, or depend on the sender?",
        "what-about-traps": "What happens if two pages only link back and forth?"
    } satisfies Record<RankDetailKey, string>,
    ownWords: "I’ll say it myself",
    add: "Add this to my sentence",
    compareTitle: "Your words can mean two different things.",
    pickOne: "Which did you mean?",
    unreadable: "I got stuck on your words.",
    noModelTitle: "We can’t read new sentences right now.",
    offlineTitle: "You’re offline right now.",
    stuck: "Let’s start from your idea.",
    stuckFallback: "Look at the links pointing into each page. What would you count?",
    askHint: "Can I get a hint?",
    understood: "I followed this part:",
    unclear: "I got stuck here:",
    offline: "Try one of the built-in phrases, or build your way step by step below.",
    noModel: "No sentence reader is connected here—build your way step by step below.",
    namedMethod: "Explain how links should be scored in your own words.",
    unsupported: "I can’t rank links that way yet. Try other words, or build it step by step.",
    failed: "Something timed out on my end. Try again or build it step by step.",
    backToWeb: "Back to the six pages",
    edit: "Your sentence",
    retry: "Try these words",
    fallback: "Build it step by step instead"
}

export const editor = {
    heading: "Choose how links count",
    changeHeading: "Change how links count",
    linkQuestion: "When one page points to another, what is that link worth?",
    eachLinkOne: "Count 1 vote for every link pointing in",
    splitSender: "Each page splits its current score across its links",
    jumpQuestion: "Can a reader leave links and jump to a random page?",
    followOnly: "Only follow links from page to page",
    randomJump: "Small chance at each step to jump anywhere",
    run: "Run these steps",
    backToWords: "Switch back to my own words"
}

export const playback = {
    opening: "Your words run on the six pages.",
    byHand: "Your steps run on the six pages.",
    gutFollow: (guessed: string, winner: string) =>
        guessed === winner
            ? `Your guess (${guessed}) came out #1 here.`
            : `You guessed ${guessed}; these steps put ${winner} #1.`,
    tieNote: (tied: readonly string[]) =>
        `${tied.length} pages tied (${tied.join(", ")}); ties break A–Z.`,
    ask: "Is that what you meant?",
    confirm: "Yes. Can anyone game this?",
    change: "No, let me change it",
    play: "Play flow",
    pause: "Pause",
    reset: "Restart"
}

export const attack = {
    spamRing: "I made four fake pages pointing to Target.",
    spamEvidence: "Target has the most incoming links, even though trusted pages ignore it.",
    fixedSpam: "That stopped the fake ring. Try this pair.",
    closedLoop: "LoopA and LoopB only link to each other.",
    loopEvidence: "Score keeps bouncing inside the loop until almost nothing is left outside.",
    runningLine: "Letting score flow through the web…",
    winnerLine: (winner: string) => `${winner} ended up #1.`,
    rerunsLabel: "Earlier webs with your latest steps",
    fixButton: "Change my steps",
    heldLine: "Every page holds its place.",
    heldNote: "Neither the fake link ring nor the closed loop hijacked top spot.",
    revealButton: "Who thought of this first?"
}

export const reveal = {
    matched: "You just rebuilt the idea behind search links.",
    related: "Your steps work the way web link ranking started.",
    stepsLabel: "Your steps",
    source: "Read the original paper (§ 2.1.2)",
    next: "Where else does this work?",
    ruleNote: (rule: RankRule) =>
        rule.randomJump
            ? "Trusted links pass stronger votes, and occasional random jumps stop traps from hoarding the score."
            : "Each link passes part of its sender’s score rather than counting raw links equally."
}

export const realWorld = {
    title: "Ranking college basketball from game results",
    intro: "Each loss links to the winning team, so your exact steps run unchanged on the 2024 NCAA Elite Eight through Championship games.",
    tapHint: "Tap any team above to see who it beat or lost to.",
    gamesLabel: "See the seven tournament games",
    papersNote:
        "Citation lists work the same way: important papers pass weight to the studies they cite.",
    papersSourceLabel: "Chen et al., Finding scientific gems (2007)",
    papersSourceUrl:
        "https://homes.luddy.indiana.edu/jbollen/I501F13/readings/chen_finding_scientific_gems_JOI1_1_2007.pdf",
    done: "Finish and see the map",
    retry: "Try another way"
}

export const trailCopy = {
    pastLabel: (count: number) => `Earlier steps (${count})`
}
