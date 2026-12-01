/**
 * Primary sources for Fair Elections.
 */

export const borda = {
    by: "Jean-Charles de Borda",
    year: 1770,
    when: "1770",
    source: "https://gallica.bnf.fr/ark:/12148/bpt6k35800",
    label: "Borda (1781, presented 1770), Mémoire sur les élections au scrutin"
} as const

export const condorcet = {
    by: "Marquis de Condorcet",
    year: 1785,
    when: "1785",
    source: "https://gallica.bnf.fr/ark:/12148/bpt6k417181",
    label: "Condorcet (1785), Essai sur l'application de l'analyse à la probabilité des décisions"
} as const

export const arrow = {
    by: "Kenneth J. Arrow",
    year: 1951,
    when: "1951",
    source: "https://cowles.yale.edu/publications/monographs/m12",
    label: "Arrow (1951), Social Choice and Individual Values, Cowles Monograph 12"
} as const

export const coombs = {
    by: "Clyde H. Coombs",
    year: 1964,
    when: "1964",
    source: "https://doi.org/10.1016/j.electstud.2003.08.001",
    label: "Coombs (1964), A Theory of Data, Wiley; as cited by Grofman & Feld (2004), Electoral Studies 23, p. 644"
} as const

export const burlingtonSource = {
    by: "City of Burlington, Vermont",
    year: 2009,
    when: "March 3, 2009",
    // Round counts, and Laatu's unofficial one-on-one counts, as posted on an advocacy site.
    // The official tally (burlingtonvotes.org/20090303) could not be reached to check them.
    source: "https://www.rangevoting.org/Burlington.html",
    sourceLabel: "Round counts and unofficial one-on-one counts (Laatu), via RangeVoting.org",
    // The 8,980 real ballots, which we do not use: PrefLib dataset 00005.
    ballotsSource: "https://preflib.github.io/PrefLib-Jekyll/dataset/00005",
    label: "Ballots reconstructed from the published 2009 round counts, not the original ballots."
} as const

/** Westminster elections: the one claim about plurality's age we can cite. */
export const westminster = {
    by: "UK general elections, one seat per district",
    year: 1950,
    when: "since 1950",
    source: "https://consoc.org.uk/wp-content/uploads/2019/04/David-Klemperer-Electoral-Systems-and-Electoral-Reform-in-the-UK-in-Historical-Perspective.pdf",
    label: "Klemperer (2019), Electoral Systems and Electoral Reform in the UK in Historical Perspective"
} as const

/** Appendix M of Hare's 1873 edition is Ware's; the scan's preface cites the Harvard experiments. */
export const ware = {
    by: "William R. Ware (Appendix M in Hare's book)",
    year: 1873,
    when: "1873",
    source: "https://archive.org/details/electionofrepres00hareuoft",
    label: "Hare (1873), The Election of Representatives, 4th ed., Appendix M by W. R. Ware, pp. 350-355"
} as const

export const bramsFishburn = {
    by: "Steven J. Brams & Peter C. Fishburn",
    year: 1978,
    when: "1978",
    source: "https://doi.org/10.2307/1955105",
    label: "Brams & Fishburn (1978), Approval Voting, American Political Science Review 72(3), 831-847"
} as const

export const cyYoung2016Source = {
    by: "Baseball Writers' Association of America",
    year: 2016,
    when: "November 16, 2016",
    source: "https://bbwaa.com/16-al-cy/",
    label: "BBWAA: 2016 American League Cy Young Award ballots"
} as const

export const bordaExcerpt = {
    ...borda,
    quote: "… multiplying the first votes by 3, the second votes by 2, & the third by 1 …",
    source: "https://probabilityandfinance.com/pulskamp/Borda/voting.pdf",
    translationCredit: "Translated by Richard J. Pulskamp",
    label: "Read the English translation"
} as const

export const wareExcerpt = {
    ...ware,
    by: "William R. Ware",
    quote: "If now the candidates having the fewest votes … should withdraw … their followers would naturally transfer their support",
    label: "Read Appendix M, p. 356"
} as const

// Essai (1785), p. 126, read on the archive.org scan. Our translation of
// "si on les compare deux à deux"; the full passage is on archive/primary-source-quotes.
export const condorcetExcerpt = {
    by: condorcet.by,
    year: 1785,
    quote: "… ranking the candidates by worth, if one compares them two by two …",
    source: "https://archive.org/details/essaisurlapplica00cond/page/n325",
    translationCredit: "Our translation",
    label: "Read the original French, p. 126"
} as const

export const approvalExcerpt = {
    ...bramsFishburn,
    quote: "… voters can vote for (“approve of”) as many candidates as they wish in an election.",
    label: "Read the original article"
} as const
