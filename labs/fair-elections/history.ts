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
    // Round and one-on-one counts, as published from the official tallies.
    source: "https://www.rangevoting.org/Burlington.html",
    // The 8,980 real ballots, which we do not use: PrefLib dataset 00005.
    ballotsSource: "https://preflib.github.io/PrefLib-Jekyll/dataset/00005",
    label: "Ballots reconstructed from the published 2009 round counts, not the original ballots."
} as const

/** Westminster elections: the one claim about plurality's age we can cite. */
export const westminster = {
    by: "UK general elections (single-seat districts)",
    year: 1832,
    when: "since 1832",
    source: "https://consoc.org.uk/wp-content/uploads/2019/04/David-Klemperer-Electoral-Systems-and-Electoral-Reform-in-the-UK-in-Historical-Perspective.pdf",
    label: "Klemperer (2019), Electoral Systems and Electoral Reform in the UK in Historical Perspective"
} as const

export const ware = {
    by: "William R. Ware",
    year: 1871,
    when: "1871",
    // A Harvard demonstration election; Wikipedia summarizes Ware's own Appendix M in Hare's book.
    source: "https://en.wikipedia.org/wiki/William_Robert_Ware",
    label: "Ware's 1871 demonstration election at Harvard, as summarized on Wikipedia (secondary source)"
} as const

export const bramsFishburn = {
    by: "Steven J. Brams & Peter C. Fishburn",
    year: 1978,
    when: "1978",
    source: "https://doi.org/10.2307/1955105",
    label: "Brams & Fishburn (1978), Approval Voting, American Political Science Review 72(3), 831-847"
} as const
