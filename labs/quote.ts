/**
 * An inventor's own words, shown beside the learner's sentence at the reveal.
 * Every entry was read in the cited scan or transcription; `checked` says where.
 * Quotes keep the printed spelling, including the long s (ſ). Words split at a
 * line end are joined, and […] marks text we left out.
 */

export type Translation =
    /** The source is already in English. */
    | { readonly kind: "original-english" }
    | { readonly kind: "ours"; readonly text: string }
    | {
          readonly kind: "published"
          readonly text: string
          readonly by: string
          readonly url: string
      }

/** Who is speaking, so a screen never calls a later account "their words". */
export type Voice =
    | { readonly kind: "inventor" }
    | { readonly kind: "not-the-inventor"; readonly relation: string }

export type Quote = {
    readonly author: string
    readonly title: string
    /** When the quoted work was written or printed. */
    readonly date: string
    /** Page, folio, signature or section. */
    readonly locator: string
    readonly url: string
    readonly checked: string
    /** BCP 47 tag of `text`. */
    readonly language: "ar" | "en" | "fr" | "grc" | "it" | "la"
    readonly text: string
    readonly translation: Translation
    readonly voice: Voice
    /** Where the quote and the app's method differ. */
    readonly caveat?: string
}

export type FamilyQuote<Id extends string> = Quote & { readonly family: Id }

export const quoteWordLimit = 60

/** Counts words as printed; omission marks and lone symbols such as + don't count. */
export function wordCount(text: string): number {
    return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length
}

export function englishOf(quote: Quote): string {
    return quote.translation.kind === "original-english" ? quote.text : quote.translation.text
}

export function freezeQuote<Q extends Quote>(quote: Q): Readonly<Q> {
    Object.freeze(quote.translation)
    Object.freeze(quote.voice)
    return Object.freeze(quote)
}

/** Everything wrong with a quote; the tests expect none. */
export function quoteProblems(quote: Quote): readonly string[] {
    const problems: string[] = []
    const required = ["author", "title", "date", "locator", "checked", "text"] as const
    for (const field of required) {
        if (quote[field].trim() === "") problems.push(`empty ${field}`)
    }
    if (englishOf(quote).trim() === "") problems.push("empty translation")
    if ((quote.language === "en") !== (quote.translation.kind === "original-english")) {
        problems.push("only an English source goes without a translation")
    }
    if (!/(pp?\.|ff?\.|sig\.|§) ?\S/.test(quote.locator)) {
        problems.push("locator names no page, folio, signature or section")
    }
    const urls = [quote.url]
    if (quote.translation.kind === "published") urls.push(quote.translation.url)
    if (urls.some((url) => !url.startsWith("https://"))) problems.push("url is not https")
    if (wordCount(quote.text) > quoteWordLimit) problems.push("quote is too long")
    // Latin, Greek and Arabic need more words in English than on the page.
    if (wordCount(englishOf(quote)) > quoteWordLimit + 10) problems.push("translation is too long")
    return problems
}
