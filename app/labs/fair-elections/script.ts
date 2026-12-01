import { authoringOptions, type DetailKey, draftOptions, placeName } from "@/labs/fair-elections"
import { describeVotingSteps } from "@/labs/fair-elections/describe"
import type { Count, TieBreak } from "@/labs/fair-elections/rule"

export const problem = {
    title: "Where should we eat?",
    introduction:
        "Seven friends ranked three dinner spots, and you’ll test your way of picking one.",
    ballots: "Sample votes · 1 is each friend’s favorite",
    prompt: "How would you use their lists to pick one?",
    submit: "Show me my count",
    byHand: "Build it by hand"
}

export const progress = {
    label: "Your experiment",
    invent: "Invent",
    test: "Test",
    improve: "Improve",
    meet: "Meet",
    apply: "Use it"
}

export const reading = {
    working: "I'm turning your idea into steps…",
    missing: "One more choice before I count",
    cycle: "Sometimes no place beats every other one.",
    questions: {
        "tie-break": "What if two places end up even?",
        "nobody-beats-all": "What should happen then?",
        "how-to-win": "What should I count on each friend's list?",
        points: "How many points should each choice get?",
        "remove-who": "Which place should I cross out each time?",
        "stop-when": "When should I stop crossing out places?"
    } satisfies Record<DetailKey, string>,
    alphabetical: "Pick whichever comes first in the alphabet",
    draw: "Flip a coin",
    ownWords: "I'll say it myself",
    add: "Add this to my sentence",
    tooLong: "Shorten your sentence to make room for the answer.",
    revise: "Let me shorten it",
    ambiguous: "Your sentence can mean two different things.",
    same: (winner: string) => `Both pick ${winner} here, but not on every set of votes.`,
    different: (a: string, b: string) =>
        `On these votes the first picks ${a} and the second picks ${b}.`,
    choose: "Which did you mean?",
    earlier: "Show me the earlier choices",
    more: "Show me the other choices",
    unreadable: "Try your idea by hand",
    stuck: "Start with one friend’s list",
    stuckFallback: "What would you do with one friend’s list?",
    askHint: "Get a hint",
    understood: "I followed this part:",
    unclear: "I got stuck here:",
    offline: "I can follow more sentences when you're online.",
    unsupported: "I can try ideas that use these friends’ lists.",
    partial: "I can compare the places, and you can choose what to count next.",
    failed: "The sentence reader needs more time.",
    noModel: "The sentence reader is unavailable here.",
    namedMethod: "Tell me how you'd count the votes in your own words.",
    edit: "Your sentence",
    retry: "Try these words",
    fallback: "Build it by hand",
    reviseSentence: "Edit my sentence"
}

export const readBack = {
    opening: "Here’s how I counted your idea",
    byHand: "Here’s how your steps count",
    stepsSummary: (winner: string) => `Your steps picked ${winner}`,
    summary: (sentence: string, winner: string) => `You wrote: ${sentence}. It picked ${winner}.`,
    result: (winner: string) => `Your count picks ${winner}.`,
    favorite: (winner: string, count: number) => `${winner} was the favorite of ${count} friends.`,
    points: (winner: string, score: number) =>
        `${winner} got ${score} ${score === 1 ? "point" : "points"}.`,
    leastLast: (winner: string, score: number) => `${score} friends ranked ${winner} last.`,
    wins: (winner: string, score: number) =>
        `${winner} won ${score} ${score === 1 ? "comparison" : "comparisons"}.`,
    removed: (places: readonly string[], winner: string) =>
        `After crossing out ${places.join(" and ")}, your rule picked ${winner}.`,
    tie: (winner: string, a: string, b: string) =>
        `${a} and ${b} came out even. Your way of settling ties put ${winner} first.`,
    nextChoice: (winner: string, place: number, score: number) =>
        `${score} ${score === 1 ? "friend" : "friends"} ranked ${winner} ${placeName(place)}. That broke the tie.`,
    stillTied: (winner: string) =>
        `They were still tied, and ${winner} comes first alphabetically.`,
    ask: "Is that what you meant?",
    confirm: "Yes. Will it hold up?",
    change: "Let me change it"
}

export const objection = {
    first: "I found another group to try.",
    fixed: "That one's fixed. This group still trips it up.",
    another: "This group trips up your new count.",
    reconstructed: "Example rankings adapted from the 2009 Burlington election.",
    winner: (winner: string) => `Your count picks ${winner}.`,
    prefer: (favorite: string, other: string, count: number, total: number) =>
        `${count} of these ${total} friends would rather have ${favorite} than ${other}.`,
    alsoPrefer: (favorite: string, other: string) => `prefer ${favorite} over ${other}`,
    spoiler: (loser: string, before: string, after: string) =>
        `With ${loser}: ${before}. Without ${loser}: ${after}. Nobody changed their mind.`,
    ask: (winner: string) => `Is ${winner} fair for this group?`,
    askSpoiler: "Should taking one place off change the winner?",
    fair: "Fair",
    unfair: "Not fair",
    no: (winner: string, favorite: string) =>
        `It picked ${winner}, but most of this group preferred ${favorite}.`,
    yes: (favorite: string, count: number, total: number) =>
        `Fair enough. ${count} of ${total} still prefer ${favorite}.`,
    noSpoiler: (loser: string) => `Taking ${loser} off changed where they go.`,
    yesSpoiler: (loser: string) => `Fair enough. Some would ask why ${loser} gets a say.`,
    keepGroup: "If you change your count, I'll try it on this group again.",
    change: "Can I improve my count?",
    keep: "Keep it. Who thought of it first?",
    without: (place: string) => `The same votes without ${place}`,
    summary: (winner: string) => `Another group → ${winner}`
}

export const change = {
    opening: "Let’s try a different count",
    beforeExample: "Here’s your idea to change",
    steps: "Try changing one of your steps",
    rerun: "I’ll try your new count on every group so far.",
    submit: "Show me what this does",
    groups: "Your new count on earlier groups",
    comparison: (before: string, after: string) => `Before: ${before}. Now: ${after}.`,
    fixed: "Fixed",
    stillBroken: "Still broken",
    preferred: (count: number, total: number, favorite: string) =>
        `${count} of ${total} preferred ${favorite}.`,
    nowWins: (place: string) => `${place} now wins, so taking it off would take away the winner.`,
    showVotes: "See these votes",
    votesLabel: "Votes",
    tryMore: "Does it hold up on other groups?",
    held: "I tried more groups. Your count held.",
    seen: "I tried every kind of trouble I know. Nothing new turned up.",
    history: "Who came up with this first?",
    edited: "Edited",
    summary: "You changed how they decide"
}

export const history = {
    opening: (method: string) => `You came up with ${method}`,
    related: "Someone else worked on this problem",
    yours: "Your idea",
    translation: "translation",
    source: "source",
    connections: {
        borda: "You and Borda both gave higher choices more points.",
        plurality: "You counted only favorites. Borda counted second and third choices too.",
        irv: "You dropped the place with the fewest first choices and counted again. William R. Ware described moving those votes to the next choice.",
        condorcet: "You compared two places at a time. So did Condorcet.",
        approval:
            "You gave the same number of points to choices above a cutoff. Brams and Fishburn studied a vote where each voter decides where to put that cutoff.",
        coombs: "You crossed out the place with the most last choices. Coombs described the same move in 1964.",
        custom: "Borda also started with ranked choices. He used them to make a different way to count the same ballots."
    },
    realLife: "Where else could I use my count?",
    shortSummary: "Who thought of it",
    summary: "Who came up with it first?"
}

export const baseball = {
    opening: "Try your count on a real vote",
    setup: "These are the real 2016 Cy Young ballots: 30 baseball writers, each ranking five pitchers.",
    first: (method: string, winner: string) =>
        `You started by ${method}. On these ballots, that picks ${winner}.`,
    pointsForSecondToo: "giving points for second place too",
    firstVotes: (count: number) => `${count} writers put him first.`,
    changed: (method: string, winner: string) =>
        `After that group of friends, you switched to ${method}: ${winner}.`,
    changedBefore: (method: string, winner: string) =>
        `You changed it to ${method}. That picks ${winner}.`,
    official: (winner: string, score: number, second: number) =>
        `The writers' own rule counts all five places: ${winner}, ${score} to ${second}. He won.`,
    agrees: (winner: string) => `Both of your rules pick ${winner}.`,
    swap: (writer: string, winner: string) =>
        `If ${writer} had swapped two names on their ballot, your new rule would have picked ${winner} instead.`,
    swapMany: (count: number, winner: string) =>
        `If ${count} writers had each swapped two names, your new rule would have picked ${winner} instead.`,
    ask: "Who would you give the award to?",
    verlander: "Verlander",
    porcello: "Porcello",
    answerOpening: (name: string) => `${name} gets your vote`,
    fromDinner: "Dinner votes",
    toBaseball: "Award votes",
    explanation: "You made a way to pick dinner and used it to count a real award vote.",
    whatComesAfter: "What comes after this?",
    restart: "New question",
    summary: "The 2016 Cy Young vote",
    defended: (name: string) => `You picked ${name}`,
    countsLabel: "Your counts",
    firstCount: "Your first count",
    finalCount: "Your final count",
    tally: "What the ballots say",
    pitcher: "Pitcher",
    firstPlace: "1st place",
    secondPlace: "2nd place",
    officialPoints: "Official points",
    openTwo: "Open two ballots",
    twoLabel: "2 ballots",
    openChanged: "See what would change on those ballots",
    changedLabel: "Ballot changes",
    ballotPoints: "The points shown are what each pitcher got on that ballot.",
    openAll: (count: number) => `See all ${count} ballots`,
    allLabel: (count: number) => `${count} ballots`,
    ballot: (number: number) => `Ballot ${number}`,
    ranking: "Published ballots, first choice at the top",
    published: "See the baseball writers' published votes",
    publishedLabel: "Published votes",
    unlisted: "Unlisted",
    imagined: "Imagined ballot changes"
}

export const playback = {
    label: "Playback",
    stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
    allSteps: (total: number) => `All ${total} steps`,
    back: "Back a step",
    next: "Next step",
    replay: "Replay",
    pause: "Pause",
    play: "Play",
    result: "Show result",
    removed: (place: string) => `${place} drops out.`,
    crossed: (place: string) => `Cross out ${place}. Move the other choices up.`,
    matchLabel: "Ballots that prefer each place",
    prefer: (count: number, place: string) => `${count} prefer ${place}.`,
    friendOrder: (count: number) =>
        `${count} ${count === 1 ? "friend chose" : "friends chose"} this order`,
    lastChoice: "Last choice",
    favorite: "First choice",
    picked: (winner: string) => `Picks ${winner}.`,
    countAgain: "Count last choices again.",
    countLast: "Count how often each place comes last.",
    measures: {
        points: "Points",
        "first-choices": "First choices",
        "second-choices": "Second choices",
        "third-choices": "Third choices",
        "last-places": "Last choices",
        wins: "One-on-one wins"
    },
    steps: describeVotingSteps,
    place: placeName
}

export const editor = {
    opening: "Build your count one step at a time",
    wordOpening: "Here’s your sentence to edit",
    heading: "Build your count",
    submit: "Show me my count",
    words: "Put it in words instead",
    choices: authoringOptions,
    options: draftOptions,
    preview: "Here’s how your count works",
    extra: "Remove the second set of steps, or choose to use it when no place beats all the others.",
    invalid: (reason: string) => reason,
    missing: {
        "tie-break": "Choose what should happen if places tie.",
        "nobody-beats-all": "Choose what to count if no place beats all the others.",
        "how-to-win": "Choose what a place has to do to win.",
        "remove-who": "Choose which place to cross out.",
        "stop-when": "Choose when to stop crossing out places."
    } satisfies Partial<Record<DetailKey, string>>,
    fallback: "If no place beats all the others, what should we count?",
    firstMove: "Choose what to do with the votes first.",
    tie: "If places tie",
    tieOptions: [
        ["alphabetical", "Earlier in the alphabet wins"],
        ["fewest-last", "Fewer last choices, then alphabetical"],
        ["next-choices", "More second choices, then third choices"],
        ["draw", "Draw once. Keep the draw when replaying."]
    ] as const,
    choose: "Choose…",
    seeLists: "See the friends’ lists",
    points: "Points by choice",
    pointsHelp: "Enter points for the choices you add. Any choice you leave out gets zero.",
    choice: (index: number) => `${placeName(index)} choice`,
    addPoints: (index: number) => `Add points for ${placeName(index)} choice`,
    removePoints: "Remove last points box",
    countLast: "Pick the place the fewest friends put at the bottom of their lists.",
    compare:
        "For each pair of places, count how many friends put each one higher. The place more friends put higher wins that comparison.",
    win: "What does it take to win?",
    winOptions: [
        ["most", "Wins the most comparisons"],
        ["all", "Beats every other place"]
    ] as const,
    crossOut: "Which place do we cross out each time?",
    crossOutOptions: [
        ["fewest-first", "Place the fewest friends put first"],
        ["most-last", "Place the most friends put last"],
        ["fewest-points", "Place with the fewest points"],
        ["loses-one-on-one", "Less preferred of the two with fewest first choices"]
    ] as const,
    bottomTwo:
        "Take the two places with the fewest first choices. Cross out the one fewer friends prefer.",
    stop: "When do we stop crossing out places?",
    stopOptions: [
        ["majority", "One place gets more than half of the first choices"],
        ["one-left", "One place is left"]
    ] as const,
    remove: "Remove"
}

export function countName(count: Count): string {
    switch (count.kind) {
        case "fewest-last":
            return "Count last places once"
        case "one-on-one-wins":
            return "Count comparisons won"
        case "points":
            return `Give ${count.points.join(" / ")} points by choice`
        case "beats-everyone":
            return `Beat every other place or ${countName(count.otherwise).toLowerCase()}`
        case "rounds": {
            const { remove, until } = count
            if (remove.kind === "most-last" && until === "one-left")
                return "Keep crossing out the least-liked place"
            const action =
                remove.kind === "most-last"
                    ? "Cross off the most last choices"
                    : remove.kind === "fewest-first"
                      ? "Cross off the fewest first choices"
                      : remove.kind === "fewest-points"
                        ? `Cross off the fewest points (${remove.points.join(" / ")})`
                        : "Cross off the less preferred of the bottom two"
            return until === "one-left" ? action : `${action} until a majority`
        }
    }
}

export const tieNames: Record<TieBreak, string> = {
    alphabetical: "alphabetical if tied",
    "fewest-last": "fewer last choices if tied",
    "next-choices": "more next choices if tied",
    draw: "draw if tied"
}

export function counting(count: Count): string {
    switch (count.kind) {
        case "points":
            if (
                (count.points[0] ?? 0) > 0 &&
                count.points.slice(1).every((points) => points === 0)
            ) {
                return "counting only favorites"
            }
            if (
                (count.points[0] ?? 0) > 0 &&
                (count.points[1] ?? 0) > 0 &&
                count.points.slice(2).every((points) => points === 0)
            ) {
                return "giving points for first and second place"
            }
            return `giving ${count.points.join(" / ")} points by choice`
        case "fewest-last":
            return "counting last places once"
        case "one-on-one-wins":
            return "counting how many comparisons each choice wins"
        case "beats-everyone":
            return `looking for a choice that beats every other choice, then ${counting(count.otherwise)} if none does`
        case "rounds": {
            const action = {
                "most-last": "crossing out the choice most people put last",
                "fewest-first": "crossing out the choice fewest people put first",
                "fewest-points": "crossing out the choice with the fewest points",
                "loses-one-on-one":
                    "crossing out the less preferred of the two with the fewest first choices"
            }[count.remove.kind]
            return `${action} until ${count.until === "one-left" ? "one choice is left" : "one choice has more than half the first choices"}`
        }
    }
}

export const trailCopy = {
    title: (count: number) => `Your steps · ${count}`,
    tie: "Ties",
    groups: "Earlier groups",
    held: "It held",
    seen: "Nothing new"
}
