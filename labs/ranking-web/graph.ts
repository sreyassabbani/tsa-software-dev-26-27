export type WebPage = string

export type WebGraph = {
    readonly pages: readonly WebPage[]
    /** Outgoing links from each page. */
    readonly links: Readonly<Record<WebPage, readonly WebPage[]>>
    /** Pages planted purely to boost one fake target in the attack graph. */
    readonly spamPages: readonly WebPage[]
    readonly trustedTop: WebPage
}

export const sampleWeb: WebGraph = {
    pages: ["Library", "News", "Guide", "Promo1", "Promo2", "Promo3"],
    links: {
        Library: ["News", "Guide"],
        News: ["Library"],
        Guide: ["Library", "News"],
        Promo1: ["Promo2", "Promo3"],
        Promo2: ["Promo1", "Promo3"],
        Promo3: ["Promo1", "Promo2"]
    },
    spamPages: ["Promo1", "Promo2", "Promo3"],
    trustedTop: "Library"
}

export const spamRingWeb: WebGraph = {
    pages: ["Library", "Guide", "News", "Target", "Fake1", "Fake2", "Fake3", "Fake4"],
    links: {
        Library: ["Guide", "News"],
        Guide: ["Library", "News"],
        News: ["Library", "Guide"],
        Target: ["News"],
        Fake1: ["Target"],
        Fake2: ["Target"],
        Fake3: ["Target"],
        Fake4: ["Target"]
    },
    spamPages: ["Target", "Fake1", "Fake2", "Fake3", "Fake4"],
    trustedTop: "Library"
}

export const trapWeb: WebGraph = {
    pages: ["Home", "Guide", "News", "Index", "Reference", "LoopA", "LoopB"],
    links: {
        Home: ["Reference", "Guide", "News"],
        Guide: ["Reference", "Home"],
        News: ["Reference", "Home"],
        Index: ["Reference", "Home", "Guide", "News", "LoopA"],
        Reference: ["Home", "Guide", "News", "Index"],
        LoopA: ["LoopB"],
        LoopB: ["LoopA"]
    },
    spamPages: ["LoopA", "LoopB"],
    trustedTop: "Reference"
}
