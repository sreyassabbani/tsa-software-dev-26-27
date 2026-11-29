/**
 * Primary-source wording for each Fair Elections reveal.
 */
import { type FamilyQuote, freezeQuote } from "../quote"
import type { ElectionFamilyId } from "./beats"

const entries: readonly FamilyQuote<ElectionFamilyId>[] = [
    {
        family: "borda",
        author: "Jean-Charles de Borda",
        title: "Mémoire sur les élections au scrutin, Histoire de l’Académie royale des sciences, année 1781",
        date: "printed 1784",
        locator: "p. 660",
        url: "https://archive.org/details/histoiredelacad81hist/page/n827",
        checked: "Read on the archive.org scan of the volume, p. 660.",
        language: "fr",
        text: "Pour cela, on multipliera par a, le nombre des dernières voix données à chaque ſujet ; par a + b, le nombre des avant-dernières voix ; par a + 2 b, le nombre des voix précédentes & ainſi de ſuite, on ordonnera tous ces différens produits pour chaque ſujet, & les ſommes de ces produits repréſenteront la valeur des ſuffrages accordés.",
        translation: {
            kind: "published",
            text: "For this, one will multiply by a, the number of last place votes given to each subject; by a + b, the number of the last but one votes; by a+2b, the number of preceding votes & so forth; one will set in order all these different products for each subject, & the sums of these products will represent the value of the suffrages accorded.",
            by: "Richard J. Pulskamp, 2009",
            url: "https://gtfp.cs.rhul.ac.uk/pulskamp/Borda/voting.pdf"
        },
        voice: { kind: "inventor" }
    },
    {
        family: "condorcet",
        author: "Marquis de Condorcet",
        title: "Essai sur l’application de l’analyse à la probabilité des décisions rendues à la pluralité des voix",
        date: "1785",
        locator: "p. 126",
        url: "https://archive.org/details/essaisurlapplica00cond/page/n325",
        checked: "Read on the archive.org scan, p. 126. The fraction is typed on one line.",
        language: "fr",
        text: "Chaque Votant ayant donné ainſi ſon avis, en indiquant l’ordre de valeur des Candidats, ſi on les compare deux à deux, on aura dans chaque avis n.(n−1)/2 propoſitions à conſidérer ſéparément. Prenant le nombre de chaque fois que chacune eſt compriſe dans l’avis d’un des q Votans, on aura le nombre de voix qui adoptent chaque propoſition;",
        translation: {
            kind: "ours",
            text: "When each voter has given an opinion this way, ranking the candidates by worth, comparing them two by two gives n(n−1)/2 statements in each opinion to consider separately. Counting how often each appears in the opinions of the q voters gives the number of votes for each statement;"
        },
        voice: { kind: "inventor" }
    },
    {
        family: "irv",
        author: "Standing Committee of the Electors, Harvard (William R. Ware and others)",
        title: "Report on the Nomination of Overseers (1872), in Thomas Hare, The Election of Representatives, 4th ed., Appendix M",
        date: "1872, printed 1873",
        locator: "pp. 356–357, note 1",
        url: "https://archive.org/details/electionreprese01haregoog/page/n412",
        checked: "Read on the archive.org scan, from the foot of p. 356 onto p. 357.",
        language: "en",
        text: "If now the candidates having the fewest votes, say those with only a single follower, should withdraw, and then the candidates with two votes, and so on, their followers would naturally transfer their support to more prominent men, who would thus gradually collect enough supporters to elect them.",
        translation: { kind: "original-english" },
        voice: {
            kind: "not-the-inventor",
            relation: "a committee Ware sat on, explaining Thomas Hare’s system"
        },
        caveat: "About filling several seats. On p. 353 Ware writes that it also works for choosing one."
    },
    {
        family: "approval",
        author: "Steven J. Brams and Peter C. Fishburn",
        title: "Approval Voting, American Political Science Review 72(3)",
        date: "1978",
        locator: "p. 831",
        url: "https://moodle.epfl.ch/pluginfile.php/2717296/mod_resource/content/1/1955105.pdf",
        checked: "Read on a scan of the article, p. 831.",
        language: "en",
        text: "Under approval voting, voters are allowed to vote for (“approve of”) as many candidates as they wish but cannot cast more than one vote for each candidate […]. The winner is the candidate with the greatest vote total.",
        translation: { kind: "original-english" },
        voice: { kind: "not-the-inventor", relation: "authors of a 1978 study of the method" },
        caveat: "The app’s version has each voter back exactly their top two."
    }
]

export const theirWords = Object.freeze(entries.map(freezeQuote))

/** Families we could not quote from a source we read, with the reason. */
export const unquoted: Readonly<Partial<Record<ElectionFamilyId, string>>> = Object.freeze({
    plurality: "Counting only 1st choices has no known inventor to quote."
})
