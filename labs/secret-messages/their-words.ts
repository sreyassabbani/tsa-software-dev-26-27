/**
 * Primary-source wording for each Secret Messages reveal.
 */
import { type FamilyQuote, freezeQuote, type Quote } from "../quote"
import type { FamilyId } from "./reveal-data"

const entries: readonly FamilyQuote<FamilyId>[] = [
    {
        family: "caesar",
        author: "Suetonius",
        title: "De vita Caesarum: Divus Julius",
        date: "c. AD 120",
        locator: "§56.6",
        url: "https://penelope.uchicago.edu/Thayer/L/Roman/Texts/Suetonius/12Caesars/Julius*.html",
        checked: "Read in the LacusCurtius transcription of the Latin, §56.6.",
        language: "la",
        text: "per notas scripsit, id est sic structo litterarum ordine, ut nullum verbum effici posset; quae si qui investigare et persequi velit, quartam elementorum litteram, id est D pro A et perinde reliquas commutet.",
        translation: {
            kind: "published",
            text: "he wrote it in cipher, that is, by so changing the order of the letters of the alphabet, that not a word could be made out. If anyone wishes to decipher these, and get at their meaning, he must substitute the fourth letter of the alphabet, namely D, for A, and so with the others.",
            by: "J. C. Rolfe, Loeb Classical Library, 1913",
            url: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Suetonius/12Caesars/Julius*.html"
        },
        voice: {
            kind: "not-the-inventor",
            relation: "a Roman biographer describing Julius Caesar's letters"
        }
    },
    {
        family: "substitution",
        author: "Al-Kindi",
        title: "Treatise on extracting hidden messages, in Mrayati, Meer Alam and al-Tayyan (eds.), ʿIlm al-taʿmiya wa-stikhraj al-muʿamma ʿinda al-ʿArab",
        date: "800s",
        locator: "p. 216",
        url: "https://archive.org/details/BBib-Alex-03259/page/n223",
        checked:
            "Read on the archive.org scan of the printed Arabic edition, p. 216. Vowel marks are left out here.",
        language: "ar",
        text: "[…] إذا عرف بأي لسان هو أن يوجد من ذلك اللسان كتاب قدر ما يقع في جلد أو ما أشبهه، فنعد ما فيه من كل نوع من أنواع حروفه، فنكتب على أكثرها عدداً الأول، والذي يليه في الكثرة الثاني، […] ثم ننظر في الكتاب الذي نريد استخراجه فنصنف أيضاً أنواع صوره، فننظر إلى أكثرها عدداً، فنسمه بسمة الحرف الأول،",
        translation: {
            kind: "ours",
            text: "One way to work out a hidden message, if we know its language, is to find about a sheet of writing in that language and count each kind of letter. We mark the most frequent “first”, the next “second”, […] Then we sort the symbols of the message we want to solve, and give the most frequent one the first letter’s mark,"
        },
        voice: {
            kind: "not-the-inventor",
            relation: "the author of the oldest surviving guide to breaking it by counting"
        },
        caveat: "This describes how to break the method, not how to make it."
    },
    {
        family: "trithemius",
        author: "Johannes Trithemius",
        title: "Polygraphiae libri sex",
        date: "1518",
        locator: "book V, sig. o iij",
        url: "https://archive.org/details/b33552137/page/n476",
        checked:
            "Read on the archive.org scan of the Wellcome copy, below the first expansion of the straight table.",
        language: "la",
        text: "In primo nanqꝫ alphabeto pro a capitur b, pro b accipitur c, & ita conſequēter, ut patet clarius intuenti. In ſecundo alphabeto pro a capitur c, in tertio d, in quarto e, in quinto f, ſicut ordinis docet locatio.",
        translation: {
            kind: "ours",
            text: "For in the first alphabet b is taken for a, c is used for b, and so on, as a closer look makes plain. In the second alphabet c is taken for a, in the third d, in the fourth e, in the fifth f, as their order of placing shows."
        },
        voice: { kind: "inventor" },
        caveat: "The passage describes the stepped alphabets; it does not say here to take a new one for each letter."
    },
    {
        family: "bellaso",
        author: "Giovan Battista Bellaso",
        title: "La cifra del Sig. Giovan Battista Belaso",
        date: "1553",
        locator: "p. [3]",
        url: "https://gutenberg.beic.it/webclient/DeliveryManager?pid=11404213&custom_att_2=simple_viewer",
        checked:
            "Read on the BEIC library scan, third page, under “Il modo d’usar la cifra è questo”.",
        language: "it",
        text: "Oue, come uedete, il modo è, che le parole del cõtraſegno ſi ſcriuono fin che durano. Et come ſono finite, ſi ricominciano da capo, & coſi ſi farà di continuo, ſe ben uoleſſimo ſcriuere cento & mille fogli di carta, […]",
        translation: {
            kind: "ours",
            text: "Here, as you see, the way is that the words of the countersign are written out for as long as they last. And when they are finished, they start again from the beginning, and so it goes on, even if we wanted to write a hundred or a thousand sheets of paper, […]"
        },
        voice: { kind: "inventor" }
    },
    {
        family: "autokey",
        author: "Blaise de Vigenère",
        title: "Traicté des chiffres, ou secretes manieres d’escrire",
        date: "1586",
        locator: "f. 49r",
        url: "https://archive.org/details/TraictDesChiffresOuSecretes...VigenreBlaiseBpt6k94009991/page/n105",
        checked:
            "Read on the archive.org copy of the BnF scan, f. 49r. “m’arteſterois” is as we read the print.",
        language: "fr",
        text: "ie m’arteſterois plus volontiers à vne ſeule lettre, dont de main en main partira ſucceſſiuement tout le reſte, cõme ſi elles venoient à naiſtre les vnes des autres; […] en chiffrant touſiours la ſubſequente par la precedente",
        translation: {
            kind: "ours",
            text: "I would rather settle on a single letter, from which all the rest will follow one after another, as if they were born from each other; […] by always enciphering the next letter with the one before it"
        },
        voice: { kind: "inventor" }
    },
    {
        family: "one-time-pad",
        author: "Claude E. Shannon",
        title: "Communication Theory of Secrecy Systems, Bell System Technical Journal 28(4)",
        date: "1949",
        locator: "p. 667",
        url: "https://archive.org/details/bstj28-4-656",
        checked: "Read on the archive.org scan, p. 667. The formula is typed on one line.",
        language: "en",
        text: "When the Vigenère is used with an unlimited key, never repeating, we have the Vernam system, with eᵢ = mᵢ + kᵢ (mod 26) the kᵢ being chosen at random and independently among 0, 1, ⋯, 25.",
        translation: { kind: "original-english" },
        voice: {
            kind: "not-the-inventor",
            relation: "he proved it secret; he credits the system to G. S. Vernam"
        }
    },
    {
        family: "transposition",
        author: "Plutarch",
        title: "Life of Lysander, ed. Bernadotte Perrin (1916)",
        date: "ancient",
        locator: "§19.6",
        url: "https://raw.githubusercontent.com/PerseusDL/canonical-greekLit/master/data/tlg0007/tlg032/tlg0007.tlg032.perseus-grc2.xml",
        checked: "Read in the Perseus transcription of Perrin’s Greek text, chapter 19, section 6.",
        language: "grc",
        text: "ὅταν οὖν ἀπόρρητόν τι καὶ μέγα φράσαι βουληθῶσι, βιβλίον ὥσπερ ἱμάντα μακρὸν καὶ στενὸν ποιοῦντες περιελίττουσι τὴν παρʼ αὐτοῖς σκυτάλην, οὐδὲν διάλειμμα ποιοῦντες, ἀλλὰ πανταχόθεν κύκλῳ τὴν ἐπιφάνειαν αὐτῆς τῷ βιβλίῳ καταλαμβάνοντες.",
        translation: {
            kind: "published",
            text: "Whenever, then, they wish to send some secret and important message, they make a scroll of parchment long and narrow, like a leathern strap, and wind it round their scytale, leaving no vacant space thereon, but covering its surface all round with the parchment.",
            by: "Bernadotte Perrin, Loeb Classical Library, 1916",
            url: "https://raw.githubusercontent.com/PerseusDL/canonical-greekLit/master/data/tlg0007/tlg032/tlg0007.tlg032.perseus-eng2.xml"
        },
        voice: {
            kind: "not-the-inventor",
            relation: "a later biographer describing Spartan practice"
        },
        caveat: "A strip wound on a staff, not rows read down in columns."
    }
]

export const theirWords = Object.freeze(entries.map(freezeQuote))

/** Families we could not quote from a source we read, with the reason. */
export const unquoted: Readonly<Partial<Record<FamilyId, string>>> = Object.freeze({
    homophonic: "We found no description of the method by Antoine or Bonaventure Rossignol to read."
})

/** The 1883 era isn't a family: it is the rule the captured instruction card comes from. */
export const capturedInstructionsWords: Readonly<Quote> = freezeQuote({
    author: "Auguste Kerckhoffs",
    title: "La cryptographie militaire, Journal des sciences militaires IX",
    date: "January 1883",
    locator: "p. 12",
    url: "https://www.petitcolas.net/kerckhoffs/crypto_militaire_1.pdf",
    checked: "Read in Petitcolas’s typeset copy of part 1, p. 12, the second of six conditions.",
    language: "fr",
    text: "Il faut qu’il n’exige pas le secret, et qu’il puisse sans inconvénient tomber entre les mains de l’ennemi ;",
    translation: {
        kind: "ours",
        text: "The system must not need to be secret, and it must be able to fall into the enemy’s hands without causing harm;"
    },
    voice: { kind: "inventor" }
})
