import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { chromium } from "playwright"
import { checkMixedPractice } from "./check-mixed-practice.mjs"
import { previewBuilt } from "./preview-built.mjs"

// Exercise the judging build without spending on live requests, regardless of the shell config.
process.env.TRANSLATOR_ADAPTERS = ""
process.env.TRANSLATOR_PER_MINUTE = "30"
const server = await previewBuilt({ host: "127.0.0.1", port: 0 })

try {
    const baseUrl = server.resolvedUrls.local[0]
    assert.ok(baseUrl, "Vite preview must provide a local URL")
    const translate = (lab, text) =>
        fetch(new URL("/api/translate", baseUrl), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lab, text })
        })
    for (const [lab, text, count] of [
        ["secret-messages", "move every letter one forward", 1],
        ["torn-qr", "send it three times", 2],
        [
            "fair-elections",
            "first place is worth 2, second place worth 1, nothing else, ties by alphabet",
            1
        ]
    ]) {
        const rehearsed = await translate(lab, text)
        assert.equal(rehearsed.status, 200)
        assert.equal(rehearsed.headers.get("cache-control"), "no-store")
        const payload = await rehearsed.json()
        assert.equal(payload.kind, "readings")
        assert.equal(payload.readings.length, count)
    }
    console.log("Production translator serves checked, built-in readings for all three labs")
    const browser = await chromium.launch()

    try {
        // Use a fresh page and sentence so neither browser drafts nor saved readings affect this check.
        const telegramPage = await browser.newPage({ baseURL: baseUrl })
        try {
            await telegramPage.goto("/labs/telegram")
            await telegramPage.getByRole("button", { name: "Skip", exact: true }).click()
            await telegramPage
                .getByLabel("Tell your friend what to do")
                .fill(`Turn every vowel into a star on ticket ${randomUUID()}.`)
            const [response] = await Promise.all([
                telegramPage.waitForResponse(
                    (reply) =>
                        reply.url() === new URL("/api/translate", baseUrl).href &&
                        reply.request().method() === "POST"
                ),
                telegramPage.getByRole("button", { name: "Read it back" }).click()
            ])
            assert.equal(response.status(), 200)
            assert.deepEqual(await response.json(), { kind: "unavailable", reason: "no-model" })
            await telegramPage.getByText(/We couldn’t read that rule right now/).waitFor()
            await telegramPage.getByLabel("Your scrambled version").waitFor()
            console.log("Connected Telegram: no model opens the by-hand editor")
        } finally {
            await telegramPage.close()
        }

        const context = await browser.newContext({
            baseURL: baseUrl,
            viewport: { width: 390, height: 844 }
        })
        context.setDefaultTimeout(15_000)
        context.setDefaultNavigationTimeout(15_000)
        const externalRequests = new Set()
        const pageErrors = []
        const appOrigin = new URL(baseUrl).origin
        context.on("request", (request) => {
            const requestUrl = new URL(request.url())
            if (/^https?:$/.test(requestUrl.protocol) && requestUrl.origin !== appOrigin) {
                externalRequests.add(requestUrl.href)
            }
        })
        context.on("weberror", (error) => pageErrors.push(error.error().message))

        let page = await context.newPage()
        await page.goto("/")
        await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
        console.log("Online /: service worker controls the page")
        await page.close()
        await server.close()
        await context.setOffline(true)
        console.log("Production server stopped and Chromium offline")

        // Start with a freshly installed app and prove the bundle can read the rehearsal sentences.
        const readingProof = await context.newPage()
        for (const [path, sentence, input, request] of [
            [
                "/labs/telegram",
                "move every letter one forward",
                "Tell your friend what to do",
                "Read it back"
            ],
            [
                "/labs/torn-qr",
                "send it three times",
                "Tell your friend what you’ll send",
                "Read it back"
            ],
            [
                "/labs/fair-elections",
                "first place is worth 2, second place worth 1, nothing else, ties by alphabet",
                "Your way to count, in your own words",
                "Read my words"
            ]
        ]) {
            await readingProof.goto(path)
            await readingProof.getByRole("button", { name: "Skip", exact: true }).click()
            const text = readingProof.getByLabel(input)
            await text.fill(sentence)
            await readingProof.getByRole("button", { name: request }).click()
            const send = readingProof.getByRole("button", { name: "Send it", exact: true })
            if (path === "/labs/torn-qr") {
                const firstReading = readingProof.getByRole("button", { name: "I meant way 1" })
                await firstReading.waitFor()
                assert.equal(await send.isEnabled(), false)
                await firstReading.click()
            }
            const ready = send.and(readingProof.locator(":enabled"))
            await ready.waitFor()
            await readingProof.reload()
            await ready.waitFor()
            assert.equal(await text.inputValue(), sentence)
            console.log(`Offline cached reading survives reload: ${path}`)
        }
        // Leave the later by-hand exercises with fresh drafts.
        await readingProof.goto("/")
        await readingProof.getByRole("button", { name: "Start fresh" }).click()
        await readingProof.getByRole("button", { name: "Undo" }).waitFor()
        await readingProof.close()

        page = await context.newPage()
        for (const [path, text] of [
            ["/", "Can you use what you learned?"],
            ["/dev", "Component gallery · sample data"],
            ["/offline-check/missing", "Nothing here."]
        ]) {
            const visit = await page.goto(path)
            assert.ok(visit?.fromServiceWorker(), `Expected an offline document for ${path}`)
            await page.getByText(text, { exact: true }).waitFor()
            const reload = await page.reload()
            assert.ok(reload?.fromServiceWorker(), `Expected an offline reload for ${path}`)
            await page.getByText(text, { exact: true }).waitFor()
            console.log(`Offline ${path}: opened and reloaded from service worker`)
        }

        await page.getByRole("link", { name: "Back to the labs" }).click()
        await page.waitForURL("/")
        await page.getByRole("link", { name: "Component gallery" }).click()
        await page.waitForURL("/dev")
        await page.getByRole("link", { name: "Home" }).click()
        await page.waitForURL("/")
        console.log("Offline navigation: missing route → / → /dev → /")
        const sample = page.getByLabel("Sample private key: blue ticket means arcade")
        await sample.selectOption("red ticket")
        await page.getByText("Friend has no key for this", { exact: true }).waitFor()
        await sample.selectOption("blue ticket")
        await page.getByText("Friend reads: arcade", { exact: true }).waitFor()
        assert.ok(
            await page.locator(".meetup-diagram").evaluate(async (img) => {
                await img.decode()
                return img.naturalWidth > 0
            }),
            "The message diagram must load offline"
        )
        for (const image of await page.locator(".home-lab-art").all()) {
            await image.scrollIntoViewIfNeeded()
            assert.ok(
                await image.evaluate(async (img) => {
                    await img.decode()
                    return img.naturalWidth > 0
                }),
                "Every lab illustration must load offline"
            )
        }
        await page.getByRole("link", { name: "Start with the meetup" }).click()
        await page.getByRole("button", { name: /Hide this location/ }).click()
        await page.getByText("Waiting for your mark", { exact: true }).waitFor()
        await page.getByRole("button", { name: "Row 1, column 1" }).click()
        await page.getByRole("button", { name: "Row 2, column 2" }).press("Space")
        await page.locator(".delivery-destination").getByText("arcade", { exact: true }).waitFor()
        await page.reload()
        await page.locator(".delivery-destination").getByText("arcade", { exact: true }).waitFor()
        await page.getByRole("button", { name: /Tell Jules & pass/ }).click()
        const original = await page
            .locator(".party-ticket")
            .getByRole("img", { name: /Drawn mark/ })
            .getAttribute("aria-label")
        await page.getByRole("button", { name: /Pass Saturday/ }).click()
        await page.getByText(/You used the same mark both days/).waitFor()
        assert.equal(await page.getByRole("img", { name: original, exact: true }).count(), 2)
        await page.getByRole("button", { name: "Revise my plan" }).click()
        await page.getByRole("button", { name: "Use a word instead" }).click()
        await page.getByLabel("Your secret word").fill("nova")
        await page.getByText("Doesn't know this mark", { exact: true }).waitFor()
        await page.reload()
        assert.equal(await page.getByLabel("Your secret word").inputValue(), "nova")
        await page.getByRole("button", { name: /Pass Saturday/ }).click()
        await page.getByText("Saturday → doesn’t know this mark").waitFor()
        await page.reload()
        await page.getByText("Saturday → doesn’t know this mark").waitFor()
        await page.getByRole("button", { name: "Revise my plan" }).click()
        await page.getByRole("checkbox", { name: /Tell Jules/ }).check()
        await page.reload()
        assert.equal(await page.getByRole("checkbox", { name: /Tell Jules/ }).isChecked(), true)
        await page.locator(".delivery-destination").getByText("arcade", { exact: true }).waitFor()
        await page.getByRole("button", { name: /Pass Saturday/ }).click()
        await page
            .getByText(/The two notes don’t match/)
            .first()
            .waitFor()
        await page.getByText("Previous attempt").click()
        await page.locator("details").getByText("Saturday → doesn’t know this mark").waitFor()
        await page.getByRole("button", { name: "Open the archive" }).click()
        await page.getByRole("heading", { name: "Mary’s key worked like yours" }).waitFor()
        const chart = page.getByRole("img", { name: /Mary’s handwritten/ })
        assert.ok(
            await chart.evaluate(async (img) => {
                await img.decode()
                return img.naturalWidth > 0
            })
        )
        await page.getByRole("link", { name: "Try the recap challenge" }).click()
        await page.waitForURL("/recap-practice")
        await page.getByText("Edition 1 of 2", { exact: true }).waitFor()
        const reason = page.getByRole("textbox", { name: "What made you decide?" })
        const advance = page.getByRole("button", { name: "Save decision and continue" })
        assert.equal(await advance.isEnabled(), false)
        await page.getByRole("radio", { name: "Share the chat", exact: true }).check()
        await page.getByLabel("Speaker 2").selectOption("☂")
        assert.equal(await advance.isEnabled(), false)
        await reason.fill("I changed the comet because Jules uses it in the public post.")
        await advance.press("Enter")
        await page.getByText("Edition 2 of 2", { exact: true }).waitFor()
        assert.equal(await page.getByText("What happened with your draft").count(), 0)
        assert.equal(
            await page.getByRole("radio", { name: "Share the chat", exact: true }).isChecked(),
            false
        )
        await page.reload()
        await page.getByText("Edition 2 of 2", { exact: true }).waitFor()
        await page.setViewportSize({ width: 320, height: 700 })
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
        await page.getByRole("radio", { name: "Share the chat", exact: true }).check()
        assert.equal(await page.getByLabel("Speaker 2").inputValue(), "☄")
        await reason.fill("I could keep the drawings this time. Jules’s sign is different.")
        await page.getByRole("button", { name: "Compare both decisions" }).click()
        await page.getByRole("heading", { name: "What could viewers work out?" }).waitFor()
        await page.getByText("You shared the chat with Flower and Umbrella.").waitFor()
        await page.getByText("You shared the chat with Flower and Comet.").waitFor()
        await page
            .getByText("The original chat gave viewers a symbol they could connect to Jules.")
            .waitFor()
        await page
            .getByText("The original chat had no symbol that viewers could connect to Jules.")
            .waitFor()
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
        await page.setViewportSize({ width: 1440, height: 900 })
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1440)
        await page.reload()
        await page
            .getByText("I changed the comet because Jules uses it in the public post.")
            .waitFor()
        await page
            .getByText("I could keep the drawings this time. Jules’s sign is different.")
            .waitFor()
        await checkMixedPractice(page)
        await page.getByRole("link", { name: "Review your decisions" }).waitFor()
        await page.setViewportSize({ width: 390, height: 844 })
        await page.getByRole("link", { name: /Weekend challenges/ }).click()
        console.log(
            "Offline transfer: meetup → two decisions before feedback → comparison → reload"
        )
        await page.getByRole("button", { name: /Open weekend drafts/ }).click()
        await page.getByRole("button", { name: /Dinner for one/ }).click()
        assert.equal(await page.getByText(/Same ☄ as the earlier post/).count(), 0)
        await page.getByRole("button", { name: "Edit draft" }).click()
        await page.getByRole("button", { name: /Edit speaker for “It said quantity one/ }).click()
        await page.getByRole("button", { name: "Umbrella" }).click()
        await page.getByRole("button", { name: "Keep in recap" }).click()
        await page.getByRole("button", { name: /The skate clip/ }).click()
        await page.getByRole("button", { name: "Play clip" }).click()
        await page.getByRole("button", { name: "Pause clip" }).click()
        await page.getByRole("slider").fill("6")
        await page.getByRole("button", { name: "Keep in recap" }).click()
        await page.getByRole("button", { name: /Tonight’s gig/ }).click()
        await page.getByRole("combobox").selectOption("Side entrance")
        await page.getByRole("button", { name: "Keep in recap" }).click()
        await page.getByRole("button", { name: "Share sample recap" }).click()
        await page.getByRole("button", { name: "See viewer replies" }).click()
        await page.getByText(/can’t match either speaker/).waitFor()
        await page.getByText(/That cut ends right on the landing/).waitFor()
        await page.getByText(/Found the side door/).waitFor()
        await page.getByRole("button", { name: "Try another edition" }).click()
        await page.getByRole("button", { name: /Dinner for one/ }).click()
        await page.getByRole("button", { name: "Leave out" }).click()
        await page.getByRole("button", { name: "Share sample recap" }).click()
        await page.getByRole("button", { name: "See viewer replies" }).click()
        await page.getByText(/The dinner chat stayed private/).waitFor()
        for (let edition = 0; edition < 2; edition++) {
            await page.getByRole("button", { name: "Try another edition" }).click()
            await page.getByText("Already on your story").click()
            const matched = await page.getByText("☄ Jules", { exact: true }).isVisible()
            await page.getByRole("button", { name: /Dinner for one/ }).click()
            await page.getByRole("button", { name: "Edit draft" }).click()
            await page
                .getByRole("button", { name: /Edit speaker for “It said quantity one/ })
                .click()
            await page.getByRole("button", { name: "Umbrella" }).click()
            await page.getByRole("button", { name: /Weekend drafts/ }).click()
            await page.getByRole("button", { name: "Share sample recap" }).click()
            await page.getByRole("textbox").fill("Keep the original for this comparison.")
            await page.getByRole("button", { name: "See viewer replies" }).click()
            await page
                .getByText(matched ? /Same ☄ as the earlier post/ : /My original made it in/)
                .waitFor()
            await page.getByText("Your first decision").click()
            await page.getByText(/Published the original · Keep the original/).waitFor()
        }
        await page.goto("/story")
        await page.getByRole("button", { name: "Pause", exact: true }).click()
        await page.getByRole("button", { name: "Resume" }).click()
        await page.getByRole("heading", { name: "Post the weekend recap" }).waitFor()
        await page.emulateMedia({ reducedMotion: "reduce" })
        await page.goto("/story")
        await page.getByText(/Jules messaged you privately/).waitFor()
        assert.equal(await page.getByRole("button", { name: "Pause", exact: true }).count(), 0)
        console.log("Offline meetup: unreadable → linked → revised → archive → story edit")
        const workbenches = [
            ["/labs/telegram", "How will you scramble it?"],
            [
                "/labs/fair-elections",
                "How should the group pick one winner from these ranked ballots?"
            ],
            ["/labs/torn-qr", "What will you send so a smudge can’t fool your friend?"],
            ["/labs/shorter-messages", "Give each letter its bits"],
            ["/versus", "How will you scramble it?"]
        ]

        for (const [width, height] of [
            [320, 700],
            [768, 1024],
            [844, 390],
            [1440, 900]
        ]) {
            await page.setViewportSize({ width, height })
            for (const [path, title] of workbenches) {
                await page.goto(path)
                // Every lab resumes the draft created on the first visit; Judge vs. Judge has none.
                if (path !== "/versus" && width === 320) {
                    await page.getByRole("button", { name: "Skip", exact: true }).click()
                }
                await page.getByRole("heading", { name: title }).waitFor()
                const layout = await page.locator(".workbench").evaluate((workbench) => ({
                    pageWidth: document.documentElement.scrollWidth,
                    columns: getComputedStyle(workbench).gridTemplateColumns.split(" ").length
                }))
                assert.equal(layout.pageWidth, width, `${path} overflowed at ${width}px`)
                assert.equal(layout.columns, width >= 832 ? 2 : 1, `${path} at ${width}px`)
            }
        }

        await page.setViewportSize({ width: 390, height: 700 })
        await page.goto("/labs/telegram")
        await page.getByRole("heading", { name: "How will you scramble it?" }).waitFor()
        const send = page.getByRole("button", { name: "Send it", exact: true })
        assert.equal(await send.isEnabled(), false)

        // No translator can be reached, so typing falls back to the by-hand way.
        const sentence = "Move every letter three places along."
        await page.getByLabel("Tell your friend what to do").fill(sentence)
        await page.getByRole("button", { name: "Read it back" }).click()
        await page.getByText(/We couldn’t read that rule right now/).waitFor()
        assert.equal(await page.locator("[data-given]").textContent(), "We intend to")
        const version = page.getByLabel("Your scrambled version")
        await version.fill("ZH LQWHQG WR")
        await page.getByRole("button", { name: "Check my words" }).click()
        const reading = page.getByRole("heading", { name: "Here’s what your friend will do" })
        await reading.waitFor()
        await page.getByText(/Move each letter 3 places forward/).waitFor()
        assert.equal(await send.isEnabled(), true)
        await send.click()
        const repair = page.getByRole("button", { name: "Repair it", exact: true })
        await repair.waitFor()
        await repair.click()
        await reading.waitFor()
        assert.equal(await version.inputValue(), "ZH LQWHQG WR")
        await page.getByText("That works the same way as before.").waitFor()
        assert.equal(await send.isEnabled(), false)
        await page.getByRole("button", { name: "Or describe it in words" }).click()
        assert.equal(await page.getByLabel("Tell your friend what to do").inputValue(), sentence)
        await page.getByText("Change step 1").click()
        await page.getByRole("button", { name: /one more$/ }).click()
        assert.equal(await send.isEnabled(), true)

        // One word backwards fits two rules, which wait side by side.
        await page.getByRole("button", { name: "Remove this step" }).click()
        await page.getByRole("button", { name: "Or scramble the first few words yourself" }).click()
        await version.fill("EW DNETNI OT")
        await page.getByRole("button", { name: "Check my words" }).click()
        await reading.waitFor()
        await page.getByText(/Write each word backwards/).waitFor()

        // Two letters becoming the same mark can't be undone by the friend.
        await version.fill("W* *NT*ND TO")
        await page.getByRole("button", { name: "Check my words" }).click()
        await page.getByText("✗ Your friend sees *. It could have been E or I.").waitFor()
        assert.equal(await send.isEnabled(), false)
        await page.getByRole("link", { name: "Home", exact: true }).click()
        await page.getByRole("button", { name: "Start fresh" }).click()
        await page.getByRole("button", { name: "Undo" }).click()
        await page.getByRole("link", { name: /Telegram cipher/ }).click()
        await page.getByRole("heading", { name: "How will you scramble it?" }).waitFor()
        assert.equal(await version.inputValue(), "W* *NT*ND TO")

        // A long repeating word needs more words than first shown; each answer is kept.
        const secret = "QUARTZBLIMP"
        const scrambled = [..."WEINTENDTOBEGIN"].map((letter, i) =>
            String.fromCharCode(
                65 + ((letter.charCodeAt(0) + secret.charCodeAt(i % secret.length) - 130) % 26)
            )
        )
        for (const letters of [10, 15]) {
            await version.fill(scrambled.slice(0, letters).join(""))
            await page.getByRole("button", { name: "Check my words" }).click()
            if (letters === 15) break
            await page.getByText("Scramble one more word, so the pattern is clear.").waitFor()
            const given = await page.locator("[data-given]").textContent()
            await page.reload()
            assert.equal(await page.locator("[data-given]").textContent(), given)
            assert.equal(await version.inputValue(), scrambled.slice(0, letters).join(""))
        }
        await reading.waitFor()
        await page.getByText(/matching letter of QUARTZBLIMP/).waitFor()
        await page.reload()
        await reading.waitFor()
        assert.equal(await send.isEnabled(), true)
        console.log("Offline by hand: examples survive reload until one settles the rule")
        console.log(
            "Offline workbenches: 320px phone, tablet, landscape and desktop. Telegram by hand: send, break, repair, edit and reset/undo passed."
        )
        await page.goto("/labs/torn-qr")
        // The layout pass above left an empty draft, so the lab resumes without its opening.
        const sendBits = page.getByRole("button", { name: "Send it", exact: true })
        assert.equal(await sendBits.isEnabled(), false)
        const words = page.getByLabel("Tell your friend what you’ll send")
        await words.fill("say every bit three times")
        await page.getByRole("button", { name: "Read it back" }).click()
        await page.getByText(/We couldn’t read that rule right now/).waitFor()
        const asked = (message) =>
            page.getByLabel(`Write what you’d send for the message ${message}`)
        const checkIt = page.getByRole("button", { name: "Check it" })
        await asked("1011").fill("111000111111")
        await checkIt.click()
        await asked("0110").fill("000111")
        await page.reload()
        assert.equal(await asked("0110").inputValue(), "000111")
        await page.getByRole("list", { name: "What you wrote" }).getByText("111000111111").waitFor()
        await asked("0110").fill("000111111000")
        await checkIt.click()
        const readBack = page.getByRole("heading", { name: "Here’s what you’ll send" })
        await readBack.waitFor()
        await page.reload()
        await readBack.waitFor()
        await page.getByRole("button", { name: "Or describe it in words" }).click()
        assert.equal(await words.inputValue(), "say every bit three times")
        await sendBits.click()
        const harder = page.getByRole("button", { name: "Now flip two at once" })
        await harder.waitFor()
        await page.reload()
        await harder.click()
        const skip = page.getByRole("button", { name: "Skip", exact: true })
        await skip.waitFor()
        // Leaving during the attack shows no verdict on return.
        await page.reload()
        await readBack.waitFor()
        const repairBits = page.getByRole("button", { name: "Repair it", exact: true })
        assert.equal(await repairBits.count(), 0)
        await sendBits.click()
        await skip.click()
        await repairBits.waitFor()
        await page.reload()
        await repairBits.click()
        await page.getByText("That works the same way as before.").waitFor()
        console.log(
            "Offline Torn QR: words and examples survive reload, attacked twice, no verdict replayed"
        )
        await page.goto("/labs/shorter-messages")
        await page.getByLabel("Code for E", { exact: true }).fill("101")
        await page.reload()
        assert.equal(await page.getByLabel("Code for E", { exact: true }).inputValue(), "101")
        console.log("Offline drafts: compression code survives reload")
        await page.goto("/labs/fair-elections")
        const count = page.getByRole("button", { name: "Send it", exact: true })
        assert.equal(await count.isEnabled(), false)
        await page.getByLabel("Your way to count, in your own words").fill("first choices win")
        await page.getByRole("button", { name: "Read my words" }).click()
        await page.getByText(/We couldn’t read that rule right now/).waitFor()
        await page.getByRole("button", { name: "Points for places" }).waitFor()
        assert.equal(await page.getByRole("button", { name: "Count last places" }).count(), 0)
        await page.getByRole("button", { name: "Points for places" }).click()
        await page.getByRole("spinbutton", { name: "1st" }).fill("1")
        await page.getByLabel("If candidates come out even").selectOption("alphabetical")
        await page.getByText("Your rule picks Kurt Wright").waitFor()
        await page.reload()
        await page.getByText("first choices win").waitFor()
        assert.equal(await page.getByRole("spinbutton", { name: "1st" }).inputValue(), "1")
        await page.getByText("Your rule picks Kurt Wright").waitFor()
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth)
        assert.equal(overflow, 390, "Fair Elections step editor overflowed")
        await count.click()
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page.getByRole("region", { name: "What broke" }).waitFor()
        await page.reload()
        await page.getByRole("region", { name: "What broke" }).waitFor()
        await page.getByRole("button", { name: "Change your rule" }).click()
        await page.getByText("first choices win").waitFor()
        assert.equal(await count.isEnabled(), true)
        console.log(
            "Offline Fair Elections: words → step editor → reload → broken → reload → rule kept"
        )
        const printVisit = await page.goto("/print/torn-qr")
        assert.ok(printVisit?.fromServiceWorker(), "Expected offline /print/torn-qr")
        await page.getByRole("heading", { name: "Torn QR prop" }).waitFor()
        const printReload = await page.reload()
        assert.ok(printReload?.fromServiceWorker(), "Expected offline reload for /print/torn-qr")
        const qrImages = await page.locator('img[src="/print/torn-qr-still-readable.svg"]').all()
        assert.equal(qrImages.length, 2, "Expected two printable Torn QR copies")
        for (const image of qrImages) {
            assert.ok(
                await image.evaluate(async (img) => {
                    await img.decode()
                    return img.naturalWidth > 0
                }),
                "Printable Torn QR SVG must decode offline"
            )
        }
        console.log("Offline /print/torn-qr: opened, reloaded, and both QR copies decoded")
        await page.setViewportSize({ width: 390, height: 844 })
        await page.goto("/labs/school-match")
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        const sendMatch = page.getByRole("button", { name: "Send it", exact: true })
        await page
            .getByRole("button", { name: "Students apply to their top choices first" })
            .click()
        assert.equal(await sendMatch.isEnabled(), false)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
        await page.getByRole("button", { name: "Lock a seat the moment it is filled" }).click()
        await sendMatch.click()
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page.getByRole("button", { name: "Change your rule" }).click()
        await page.getByRole("button", { name: "Keep the seat open to more offers" }).click()
        await sendMatch.click()
        await page.getByRole("button", { name: "Try 2005" }).click()
        await page.getByRole("button", { name: "Where it runs today" }).click()
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page.getByText(/Gale–Shapley deferred acceptance/).waitFor()
        await page.getByRole("button", { name: "Where it runs today" }).click()
        const tableCase = page.getByRole("region", { name: "Summer workshop tables" })
        assert.equal(await tableCase.locator("output").count(), 0)
        await tableCase.getByRole("button", { name: /Maya and Table 1 can both trade up/ }).click()
        await tableCase.getByText(/Table 1 prefers Maya over Sam/).waitFor()
        console.log("Offline School Match: broken → repaired → revealed → workshop follow-on case")
        await page.goto("/labs/secrets-in-public")
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page
            .getByRole("button", { name: "Add your secret to the public starting number" })
            .click()
        await page.getByRole("button", { name: "Large clock (7,919)" }).click()
        await page.getByRole("button", { name: "Send it", exact: true }).click()
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page.getByRole("button", { name: "Change your rule" }).click()
        await page
            .getByRole("button", {
                name: "Multiply the number by itself your secret number of times"
            })
            .click()
        await page.getByRole("button", { name: "Send it", exact: true }).click()
        await page.getByRole("button", { name: "Test against tiny clock" }).click()
        await page.getByRole("button", { name: "Where it runs today" }).click()
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page.getByText(/Diffie–Hellman key exchange/).waitFor()
        console.log(
            "Offline Secrets in Public: addition broken → repaired → power-mod survived → revealed"
        )
        await page.goto("/labs/ranking-web")
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page.getByRole("button", { name: "Count 1 for every incoming link" }).click()
        await page.getByRole("button", { name: "Only follow links on pages" }).click()
        await page.getByRole("button", { name: "Send it", exact: true }).click()
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page.getByRole("button", { name: "Change your rule" }).click()
        await page
            .getByRole("button", {
                name: "Each page splits its score evenly across its outgoing links"
            })
            .click()
        await page
            .getByRole("button", { name: "Allow a small random jump (15%) to any page" })
            .click()
        await page.getByRole("button", { name: "Send it", exact: true }).click()
        await page.getByRole("button", { name: "Where it runs today" }).click()
        await page.getByRole("button", { name: "Skip", exact: true }).click()
        await page.getByText(/PageRank/).waitFor()
        console.log(
            "Offline Ranking the Web: raw count broken → repaired → weighted+jump survived → revealed"
        )
        await page.goto("/classroom")
        await page.getByRole("heading", { name: "Class ranked vote" }).waitFor()
        await page.getByText("The rules pick different winners").waitFor()
        await page.getByRole("heading", { name: "Class cipher war" }).waitFor()
        console.log("Offline Classroom: class ranked vote and class cipher war work")
        assert.deepEqual(pageErrors, [])
        assert.deepEqual([...externalRequests], [])
        console.log("External requests:", [...externalRequests].join(", ") || "none")
    } finally {
        await browser.close()
    }
} finally {
    await server.close()
}
