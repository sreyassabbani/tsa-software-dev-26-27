import {
    authoringOptions,
    type DetailKey,
    describeVotingRule,
    draftOptions,
    placeName
} from "@/labs/fair-elections"
import type { Count, TieBreak } from "@/labs/fair-elections/rule"

export const problem = {
    title: "Seven friends, one dinner",
    introduction:
        "Ana, Ben, Cal, Dee, Eli, Fay and Gus are going out tonight. Each of them ranked three places, favorite first. They need to agree on one, and nobody's in charge.",
    ballots: "Made-up friends. 1 is each friend's favorite.",
    prompt: "How should they decide? Write it the way you'd explain it to them.",
    submit: "Show me what that does",
    byHand: "I'd rather work it out step by step"
}

export const reading = {
    working: "Turning your sentence into steps…",
    missing: "Your sentence covers almost everything. One thing it doesn't say:",
    cycle: "Your sentence says what happens when one place beats each of the others. Sometimes none does: more friends like Pizza over Thai, more like Thai over Tacos, and more like Tacos over Pizza.",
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
    ambiguous: "Your sentence can be read two ways, and they don't always pick the same place.",
    same: (winner: string) => `On these votes both pick ${winner}. On other votes they won't.`,
    different: (a: string, b: string) =>
        `On these votes the first picks ${a} and the second picks ${b}.`,
    choose: "Which did you mean?",
    earlier: "Show me the earlier choices",
    more: "Show me the other choices",
    unreadable: (sentence: string) =>
        `I couldn't turn "${sentence}" into steps for counting votes.`,
    offline:
        "Reading a new sentence needs an internet connection, and this device is offline right now.",
    unsupported:
        "This problem only has the friends' rankings to go on, so a way to decide has to use them.",
    partial:
        "I could follow the comparisons, but I couldn't turn what happens next into steps for counting votes.",
    failed: "That took too long on my end. It's not your sentence.",
    noModel: "I can't read new sentences here right now.",
    namedMethod: "Tell me how you'd count the votes in your own words.",
    edit: "Your sentence",
    retry: "Try these words",
    fallback: "Work it out step by step instead"
}

export const readBack = {
    opening: "Here's your sentence as steps, run on the seven votes.",
    byHand: "Here's what your steps do on the seven votes.",
    stepsSummary: (winner: string) => `Your steps → ${winner}`,
    summary: (sentence: string, winner: string) => ({
        words: `You wrote: '${sentence}`,
        result: `' → ${winner}`
    }),
    result: (winner: string) => `Your rule sends them to ${winner}.`,
    favorite: (winner: string, count: number) =>
        `${winner} was the favorite of ${count} friends, more than any other place.`,
    points: (winner: string, score: number) =>
        `${winner} got ${score} ${score === 1 ? "point" : "points"}.`,
    leastLast: (winner: string, score: number) => `${score} friends ranked ${winner} last.`,
    wins: (winner: string, score: number) =>
        `${winner} won ${score} ${score === 1 ? "comparison" : "comparisons"}.`,
    removed: (places: readonly string[], winner: string) =>
        `After crossing out ${places.join(" and ")}, your rule picked ${winner}.`,
    tie: (winner: string, a: string, b: string) =>
        `${a} and ${b} came out even. Your way of settling ties put ${winner} first.`,
    ask: "Is that what you meant?",
    confirm: "Yes. Would it always be fair?",
    change: "No, let me change it"
}

export const objection = {
    first: "To find out, I tried your rule on other groups of friends with different rankings. Here's one where something interesting happens.",
    fixed: "It fixed that one. Here's a different group where your new rule runs into trouble.",
    another: "Here's a different group where your new rule runs into trouble.",
    sample: "Made-up friends.",
    reconstructed: "Example rankings adapted from the 2009 Burlington election.",
    winner: (winner: string) => `Your rule sends this group to ${winner}.`,
    prefer: (favorite: string, other: string, count: number, total: number) =>
        `${count} of these ${total} friends would rather have ${favorite} than ${other}.`,
    alsoPrefer: (favorite: string, other: string, count: number, total: number) =>
        `${count} of ${total} would rather have ${favorite} than ${other}.`,
    spoiler: (loser: string, before: string, after: string) =>
        `With ${loser} on the list, your rule picks ${before}. Take ${loser} off, and nobody's ranking of the other two changes, but your rule picks ${after}.`,
    ask: (winner: string) => `Is ${winner} fair for this group?`,
    askSpoiler: "Should a place that can't win decide who does?",
    fair: "Yes, that's fair",
    unfair: "No, it isn't",
    no: (winner: string, favorite: string) =>
        `Then your rule has a problem it can't see on its own: it picked ${winner} while most of this group preferred ${favorite}.`,
    yes: (favorite: string, count: number, total: number) =>
        `Plenty of people would agree with you. Others would point to the ${count} of ${total} who preferred ${favorite}.`,
    noSpoiler: (loser: string) =>
        `Then there's a problem: taking ${loser} off the list changed where the group goes.`,
    yesSpoiler: (loser: string) =>
        `Plenty of people would agree with you. Others would ask why taking ${loser} off the list changes where the group goes.`,
    keepGroup:
        "Either way, I'll keep this group. Every time you change your rule, I'll run it on them again and show you what changes.",
    change: "Let me change my rule",
    keep: "Keep my rule. Who came up with it first?",
    without: (place: string) => `The same votes without ${place}`,
    summary: (winner: string) => `Another group → ${winner}`
}

export const change = {
    opening:
        "Your sentence is below. Change it however you like. The group above stays put, so you can see what your change does to them.",
    beforeExample:
        "Your sentence is below. Change it however you like, and I'll run it on the same seven votes.",
    steps: "Your steps are below. Change them however you like, and I'll run them again.",
    submit: "Show me what this does",
    groups: "The groups you've already tried",
    comparison: (group: string, before: string, after: string) =>
        `${group}: your old rule picked ${before}; your new one picks ${after}.`,
    firstGroup: "The group from before",
    numberedGroup: (number: number) => `Group ${number}`,
    preferred: (count: number, total: number, favorite: string) =>
        `${count} of ${total} preferred ${favorite}.`,
    nowWins: (place: string) => `${place} now wins, so taking it off would take away the winner.`,
    showVotes: "See these votes",
    tryMore: "Does it hold up on other groups?",
    held: "I tried every kind of trouble I know how to look for, and your rule handled all of it.",
    seen: "I tried every kind of trouble I know how to look for. I didn't find a different group to show you.",
    history: "Who came up with this first?",
    summary: "You changed how they decide"
}

export const history = {
    opening: "You're not the first person to think of this.",
    related: "Here's someone who thought about the same problem.",
    you: "You wrote",
    translation: "translation",
    source: "source",
    by: (name: string, year: number) => `${name}, ${year}`,
    connections: {
        borda: "You gave more points to higher choices. So did Borda, in 1770.",
        plurality:
            "You counted only first choices. Borda started from that way of counting and gave points to second and third choices too.",
        irv: "You dropped the place with the fewest first choices and counted again. William R. Ware described moving those votes to the next choice.",
        condorcet: "You compared two places at a time. So did Condorcet.",
        approval:
            "You gave the same number of points to choices above a cutoff. Brams and Fishburn studied a vote where each voter decides where to put that cutoff.",
        coombs: "You crossed out the place with the most last choices. Coombs described the same move in 1964.",
        custom: "Borda also started with ranked choices. He used them to make a different way to count the same ballots."
    },
    realLife: "Show me where my rule shows up in real life",
    summary: "Who came up with it first?"
}

export const baseball = {
    opening: "Here's one.",
    setup: "Groups that rank their choices aren't only friends at dinner. Every year, thirty baseball writers each rank the five pitchers they think were best that season, and the votes decide the American League's Cy Young Award. These are their real ballots from 2016.",
    first: (method: string, winner: string) =>
        `You started by ${method}. On these ballots, that picks ${winner}.`,
    pointsForSecondToo: "giving points for second place too",
    firstVotes: (count: number) => `${count} writers put him first.`,
    changed: (method: string, winner: string) =>
        `After the group of friends that showed the problem, you changed it to ${method}. That picks ${winner}.`,
    changedBefore: (method: string, winner: string) =>
        `You changed it to ${method}. That picks ${winner}.`,
    official: (winner: string, score: number, second: number) =>
        `The writers' own rule gives points to all five places. That picks ${winner}, ${score} to ${second}. He got the award.`,
    agrees: (winner: string) => `Both of your rules pick ${winner}.`,
    swap: (writer: string, winner: string) =>
        `If ${writer} had swapped two names on his ballot, your new rule would have picked ${winner} instead.`,
    swapMany: (count: number, winner: string) =>
        `If ${count} writers had each swapped two names, your new rule would have picked ${winner} instead.`,
    ask: "Verlander was first on more lists. Porcello got more points overall. Which would you defend?",
    verlander: "Verlander",
    porcello: "Porcello",
    answerOpening: "The writers faced the same choice the seven friends did.",
    explanation:
        "Their rule gives weight to every place on the ballot, like Borda's, so a pitcher many writers ranked second can beat one more writers ranked first. Neither answer is simply right. That's why people still argue about how to count votes.",
    restart: "Try a different question",
    summary: "The 2016 Cy Young vote",
    defended: (name: string) => `You defended ${name}`,
    counts: "See how your rules counted",
    firstCount: "Your first rule",
    finalCount: "Your final rule",
    tally: "What the ballots say",
    pitcher: "Pitcher",
    firstPlace: "1st place",
    secondPlace: "2nd place",
    officialPoints: "Official points",
    openTwo: "Open two ballots",
    openChanged: "See what would change on those ballots",
    ballotPoints: "The points shown are what each pitcher got on that ballot.",
    openAll: (count: number) => `See all ${count} ballots`,
    ballot: (number: number) => `Ballot ${number}`,
    ranking: "Published ballots, first choice at the top",
    published: "See the baseball writers' published votes",
    unlisted: "Unlisted",
    imagined: "Imagined ballot changes"
}

export const playback = {
    label: "Playback",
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
    lastMark: "↓ marks a last choice.",
    picked: (winner: string) => `Picks ${winner}.`,
    countAgain: "Count last choices again.",
    countLast: "Count how often each place comes last.",
    measures: {
        points: "Points",
        "first-choices": "First choices",
        "last-places": "Last choices",
        wins: "One-on-one wins"
    },
    steps: describeVotingRule,
    place: placeName
}

export const editor = {
    opening: "Here's where you can write the steps.",
    wordOpening: "Here's your sentence. You can change it before I try again.",
    heading: "Write the steps",
    submit: "Try these steps",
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
        ["draw", "Draw once. Keep the draw when replaying."]
    ] as const,
    choose: "Choose…",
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
