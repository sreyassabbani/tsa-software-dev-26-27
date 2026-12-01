/** Names of the learner's possible methods, which only the reveal may use. */
export const methodNames =
    /\b(?:condorcet|borda|plurality|first.past.the.post|instant.runoff|ranked.choice|approval|coombs|ware|head.to.head|hare|copeland|baldwin|nanson|schulze|minimax|smith set|single transferable vote|irv|rcv|stv|fptp|bucklin|slater|kemeny|young method|black method|alternative vote|positional scoring)\b/i

/** The tutor also keeps inventors out of its questions. */
export const hintGiveawayNames = new RegExp(
    `${methodNames.source}|\\b(?:arrow|brams|fishburn)\\b`,
    "i"
)
