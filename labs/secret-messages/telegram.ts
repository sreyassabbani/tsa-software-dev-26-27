import { createMessage } from "./message"

export const telegramSource = {
    name: "Zimmermann Telegram",
    year: 1917,
    url: "https://www.archives.gov/milestone-documents/zimmermann-telegram#transcript",
    passage:
        "Decoded transcript, from the opening sentence through the list of territories ending in Arizona.",
    letterCount: 355
} as const

const text =
    "We intend to begin on the first of February unrestricted submarine warfare. We shall endeavor in spite of this to keep the United States of America neutral. In the event of this not succeeding, we make Mexico a proposal or alliance on the following basis: make war together, make peace together, generous financial support and an understanding on our part that Mexico is to reconquer the lost territory in Texas, New Mexico, and Arizona."

const result = createMessage(text)
if (result.kind !== "valid" || result.message.letters.length !== telegramSource.letterCount) {
    throw new Error("The telegram fixture does not match its recorded length.")
}

export const telegram = result.message
