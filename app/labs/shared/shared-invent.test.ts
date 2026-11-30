import { describe, expect, test } from "bun:test"
import {
    chosenRule as fairChosenRule,
    startInvent as fairStart,
    withResult as fairWithResult,
    withText as fairWithText
} from "@/app/labs/fair-elections/invent"
import { readDraft as readFairElections } from "@/app/labs/fair-elections/read-draft"
import { saveInvent as saveFairInvent } from "@/app/labs/fair-elections/saved-draft"
import {
    afterTranslation as telegramAfterTranslation,
    blankDraft as telegramBlank,
    choose as telegramChoose,
    chosenRule as telegramChosenRule
} from "@/app/labs/secret-messages/invent-state"
import { readTelegramDraft } from "@/app/labs/secret-messages/read-draft"
import { resume as resumeTelegram } from "@/app/labs/secret-messages/saved-draft"
import {
    afterTranslation as qrAfterTranslation,
    blankDraft as qrBlank,
    choose as qrChoose
} from "@/app/labs/torn-qr/invent-state"
import { readTornQrDraft } from "@/app/labs/torn-qr/read-draft"
import { resume as resumeQr } from "@/app/labs/torn-qr/saved-draft"
import { demoReply } from "@/app/translator/demo"
import { fairElections } from "@/app/translator/fair-elections"
import { secretMessages } from "@/app/translator/secret-messages"
import { tornQr } from "@/app/translator/torn-qr"
import { firstEra as fairFirstEra } from "@/labs/fair-elections"
import { telegram, firstEra as telegramFirstEra } from "@/labs/secret-messages"
import { firstEra as qrFirstEra } from "@/labs/torn-qr"

describe("shared blank-page draft resume and confirmation", () => {
    test("Telegram resumes an ambiguous translation and lets the learner confirm a reading", () => {
        const sentence = "shift each letter by its place"
        const reply = secretMessages.validate(demoReply("secret-messages", sentence), sentence)
        if (!reply || reply.kind !== "readings") throw new Error("expected cached readings")
        const asked = telegramAfterTranslation({ ...telegramBlank, sentence }, reply, telegram)
        expect(asked.shown.kind).toBe("choosing")

        const stored = JSON.parse(
            JSON.stringify({
                stage: "inventing",
                era: telegramFirstEra,
                attempts: 0,
                invent: asked
            })
        )
        const restored = readTelegramDraft(stored)
        expect(restored?.invent.shown.kind).toBe("choosing")
        if (!restored || restored.invent.shown.kind !== "choosing") return
        expect(resumeTelegram(restored).stage).toBe("inventing")

        const firstRule = restored.invent.shown.rules[0]
        if (!firstRule) throw new Error("expected first rule")
        const confirmed = telegramChoose(restored.invent, firstRule)
        expect(telegramChosenRule(confirmed)).toBeDefined()
    })

    test("Torn QR resumes an ambiguous translation and lets the learner confirm a reading", () => {
        const sentence = "send it three times"
        const reply = tornQr.validate(demoReply("torn-qr", sentence))
        if (!reply || reply.kind !== "readings") throw new Error("expected cached readings")
        const asked = qrAfterTranslation({ ...qrBlank, sentence }, reply)
        expect(asked.shown.kind).toBe("choosing")

        const stored = JSON.parse(
            JSON.stringify({ stage: "inventing", era: qrFirstEra, attempts: 0, invent: asked })
        )
        const restored = readTornQrDraft(stored)
        expect(restored?.invent.shown.kind).toBe("choosing")
        if (!restored || restored.invent.shown.kind !== "choosing") return
        expect(resumeQr(restored).state.stage).toBe("inventing")

        const firstRule = restored.invent.shown.rules[0]
        if (!firstRule) throw new Error("expected first rule")
        const confirmed = qrChoose(restored.invent, firstRule)
        expect(confirmed.shown.kind).toBe("chosen")
    })

    test("Fair Elections resumes a translated reading and confirms it", () => {
        const sentence =
            "first place is worth 2, second place worth 1, nothing else, ties by alphabet"
        const reply = fairElections.validate(demoReply("fair-elections", sentence))
        if (!reply || reply.kind !== "readings") throw new Error("expected cached readings")
        const asked = fairWithResult(fairWithText(fairStart, sentence), reply)
        expect(fairChosenRule(asked)).toBeDefined()

        const stored = JSON.parse(
            JSON.stringify({
                stage: "inventing",
                era: fairFirstEra,
                attempts: 0,
                invent: saveFairInvent(asked)
            })
        )
        const restored = readFairElections(stored)
        expect(restored?.invent.text).toBe(sentence)
        expect(restored && fairChosenRule(restored.invent)).toEqual(fairChosenRule(asked))
    })
})
