import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { chromium } from "playwright"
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
        context.setDefaultTimeout(40_000)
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
            ]
        ]) {
            await readingProof.goto(path)
            await readingProof.getByRole("button", { name: "Skip", exact: true }).click()
            const text = readingProof.getByLabel(input)
            await text.fill(sentence)
            await readingProof.getByRole("button", { name: request }).click()
            const send = readingProof.getByRole("button", { name: "Send it", exact: true })
            const ready = send.and(readingProof.locator(":enabled"))
            await ready.waitFor()
            await readingProof.reload()
            await ready.waitFor()
            assert.equal(await text.inputValue(), sentence)
            console.log(`Offline cached reading survives reload: ${path}`)
        }
        // Leave the later by-hand exercises with fresh drafts.
        await readingProof.goto("/")
        await readingProof.evaluate(() => {
            localStorage.removeItem("reframe:progress:v1")
            localStorage.removeItem("reframe:secret-messages:used-pads")
        })
        await readingProof.close()

        page = await context.newPage()
        for (const [path, text] of [
            ["/", "Every famous idea started as a plain sentence."],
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
        await page.getByRole("link", { name: "Your profile" }).press("Enter")
        await page.waitForURL("/you")
        await page.getByText("0 XP", { exact: true }).waitFor()
        await page.goBack()
        await page.waitForURL("/")
        await page.getByRole("link", { name: "About", exact: true }).click()
        await page.waitForURL("/about")
        await page.goBack()
        await page.waitForURL("/")
        const headingFont = await page.evaluate(async () => {
            const faces = await document.fonts.load('800 42px "Host Grotesk Variable"')
            return faces.some((face) => face.status === "loaded")
        })
        assert.ok(headingFont, "Host Grotesk must load offline")
        await page.getByRole("button", { name: "Write yours", exact: true }).click()
        const questions = page.getByRole("dialog", { name: "Pick a question" })
        await questions.getByText("Coming soon", { exact: true }).waitFor()
        await questions.getByRole("link", { name: "How should a group decide?" }).click()
        await page.waitForURL((url) => url.pathname === "/labs/fair-elections")
        await page.goto("/")
        const cards = page.getByRole("region", { name: "Questions" })
        assert.equal(await cards.getByRole("img").count(), 7)
        assert.equal(await cards.getByText("Coming soon", { exact: true }).count(), 5)
        assert.equal(await cards.getByRole("link").count(), 7)
        await cards.getByRole("link", { name: "How should a group decide? Start" }).press("Enter")
        await page.waitForURL("/tracks/group-decisions")
        await page.getByRole("heading", { name: "Voting theory" }).waitFor()
        const map = page.getByRole("list", { name: "Questions" })
        assert.equal(await map.getByRole("listitem").count(), 5)
        const reload = await page.reload()
        assert.ok(
            reload?.fromServiceWorker(),
            "Expected an offline reload of the Voting theory map"
        )
        await page.getByRole("heading", { name: "Voting theory" }).waitFor()
        assert.equal(await map.getByRole("listitem").count(), 5)
        const shirt = map.getByRole("button", { name: "Five designs, only yes or no Coming soon" })
        await shirt.press("Space")
        const preview = page.getByRole("dialog", { name: "Coming soon" })
        await preview
            .getByText("The club picks a T-shirt, and each ballot only says yes or no.")
            .waitFor()
        await page.keyboard.press("Escape")
        await preview.waitFor({ state: "hidden" })
        await map.getByRole("link", { name: "Seven friends, one dinner Start" }).press("Enter")
        await page.waitForURL((url) => url.pathname === "/labs/fair-elections")
        await page.getByRole("heading", { name: "Seven friends, one dinner" }).waitFor()
        console.log(
            "Offline navigation: home → Voting theory → dinner, with a working question preview"
        )
        await page.goto("/labs/secret-messages")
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
        console.log("Offline Secret Messages: unreadable → linked → revised → archive")
        const workbenches = [
            ["/labs/telegram", "How will you scramble it?"],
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
        await page.goto("/labs/telegram")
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
        await page.goto("/labs/shorter-messages")
        await page.getByLabel("Code for E", { exact: true }).fill("101")
        await page.reload()
        assert.equal(await page.getByLabel("Code for E", { exact: true }).inputValue(), "101")
        console.log("Offline drafts: compression code survives reload")
        await checkDinner(page)
        await checkTornQr(page)
        const printVisit = await page.goto("/print/torn-qr")
        assert.ok(printVisit?.fromServiceWorker(), "Expected offline /print/torn-qr")
        await page.getByRole("heading", { name: "Try a smudge on paper" }).waitFor()
        const printReload = await page.reload()
        assert.ok(printReload?.fromServiceWorker(), "Expected offline reload for /print/torn-qr")
        // `all()` doesn't wait, so counting straight after a reload could see half a page.
        const qrImage = page.locator('img[src="/print/torn-qr-still-readable.svg"]')
        await qrImage.nth(1).waitFor()
        const qrImages = await qrImage.all()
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

async function checkTornQr(page) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await page.getByRole("link", { name: "Why does this QR code scan? Start" }).click()
    await page.waitForURL("/tracks/qr-codes")
    await page
        .getByRole("list", { name: "Questions" })
        .getByRole("link", {
            name: "Why does this QR code scan? Start"
        })
        .click()
    await page.waitForURL("/labs/torn-qr")
    const active = page.locator("article[data-active]")
    const action = (name) => active.getByRole("button", { name, exact: true })
    const heading = (name) => active.getByRole("heading", { name, exact: true })
    const headingTitle = "Why does this QR code scan?"
    await heading(headingTitle).waitFor()
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 })
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    const opening = active.getByRole("textbox")
    await opening.fill("send it three times")
    await action("What would the phone read?").press("Enter")
    await heading("I can read that 2 ways").waitFor()
    await page.reload()
    await action("Can I edit my words?").press("Enter")
    assert.equal(await active.getByRole("textbox").inputValue(), "send it three times")
    await active
        .getByRole("textbox")
        .fill("add one square that is 1 if there are an odd number of 1s")
    await action("What would this change?").press("Enter")
    await heading("Here’s what your idea sends").waitFor()
    await active
        .getByRole("group", { name: "Phone sees" })
        .getByRole("button", { name: "Square 5, 1" })
        .press("Space")
    await active.getByText("Something changed. Which square?", { exact: true }).waitFor()
    assert.equal(
        await active.getByRole("list", { name: "Possible squares" }).getByRole("listitem").count(),
        5
    )
    await action("Where would this fail?").press("Enter")
    await heading("Here’s where it fails").waitFor()
    await active
        .getByText("You spotted one weak spot. This smudge does something different.")
        .waitFor()
    await active.getByText("Read it wrong without noticing").waitFor()
    await page.reload()
    await heading("Here’s where it fails").waitFor()
    await action("Can I change what I send?").press("Enter")
    await action("Can I build it by hand?").press("Enter")
    await action("Remove step 1").press("Enter")
    for (const [i, group] of [
        [1, [1, 2, 3]],
        [2, [1, 2, 4]],
        [3, [1, 3, 4]]
    ]) {
        await action("Add a square").press("Enter")
        const added = active.getByRole("group", { name: `Extra square ${i}` })
        for (const position of group) {
            await added
                .getByRole("button", { name: `Use message square ${position}` })
                .press("Space")
        }
        await added.getByRole("combobox").selectOption("odd")
    }
    await action("What would these steps do?").press("Enter")
    await active
        .getByRole("group", { name: "Phone sees" })
        .getByRole("button", { name: /^Square 7,/ })
        .press("Space")
    await active.getByText("Found and fixed square 7").waitFor()
    await action("Where would this fail?").press("Enter")
    await heading("Here are your earlier smudges").waitFor()
    assert.equal(await active.getByText("Fixed", { exact: true }).count(), 1)
    assert.equal(await active.getByText("Still breaks", { exact: true }).count(), 1)
    await action("Where would this fail now?").press("Enter")
    await active
        .getByText("Every one-square smudge held up. Here’s another two-square smudge.")
        .waitFor()
    await action("Who worked on this first?").press("Enter")
    await heading("You found Hamming’s idea").waitFor()
    await action("Where else would this work?").press("Enter")
    await action("Can my friend flip one?").press("Enter")
    await active.getByRole("button", { name: /^Square 7,/ }).press("Space")
    await action("Which card does my idea find?").press("Enter")
    await active.getByText("Your idea found card 7.").waitFor()
    await page.reload()
    await active.getByText("Your idea found card 7.").waitFor()
    await active.getByRole("link", { name: "What comes after this?" }).press("Enter")
    await page.waitForURL("/tracks/qr-codes")
    await page.getByRole("link", { name: /Why does this QR code scan\? Done/ }).waitFor()
    await page.getByRole("progressbar", { name: /^1 of / }).waitFor()
    await page.emulateMedia({ reducedMotion: "no-preference" })
    console.log(
        "Offline QR: noticed and missed flips, hand-built repair, inventor, saved card flip and map progress"
    )
}

async function checkDinner(page) {
    const card = page.locator("[data-active]")
    const button = (name) => card.getByRole("button", { name, exact: true })
    const heading = (name) => card.getByRole("heading", { name, exact: true })
    const sentence = card.getByRole("textbox")
    const alphabetical = () => button("Pick whichever comes first in the alphabet").click()
    const goToWords = (words) =>
        page.goto(`/labs/fair-elections?words=${encodeURIComponent(words)}`)
    const agree = () => button("Yes. Would it always be fair?").click()
    const unfair = () => button("Not fair").click()
    const keep = () => button("Keep it. Who thought of it first?").click()
    const realLife = () => button("Show me where my rule shows up in real life").click()
    const fits = async () =>
        assert.equal(
            await page.evaluate(() => document.documentElement.scrollWidth),
            390,
            "Dinner trail must fit at 390px"
        )

    await page.goto("/labs/fair-elections")
    await heading("Seven friends, one dinner").waitFor()
    // The box waits for a gut pick, so the first thing asked is one easy tap.
    assert.equal(await sentence.count(), 0, "The answer box should wait for a gut pick")
    await card.getByRole("button", { name: "Pizza" }).click()
    await card.getByText("Why Pizza? Say it so anyone could follow it.").waitFor()
    await sentence.fill("whichever place gets the most first choices")
    await button("Show me what that does").click()
    await heading("What if two places end up even?").waitFor()
    await page.reload()
    await page.emulateMedia({ reducedMotion: "reduce" })
    await alphabetical()
    await page.waitForFunction(() => document.activeElement?.matches("[data-card-heading]"))
    await button("Next step").press("Space")
    await button("Back a step").press("Enter")
    await button("Show result").press("Enter")
    await card.getByText("Your rule sends them to Pizza.").waitFor()
    // Regression: Show result disables itself, which used to drop keyboard focus to the page.
    await page.waitForFunction(
        () =>
            document.activeElement instanceof HTMLButtonElement &&
            !document.activeElement.disabled &&
            document.activeElement.closest("fieldset") !== null,
        undefined,
        { timeout: 3000 }
    )
    // Regression: on a phone the confirmation used to stay below the fold after playback.
    await page.waitForFunction(
        // One pixel of slack: layout lands on fractions of a pixel.
        (confirm) => confirm.getBoundingClientRect().bottom <= window.innerHeight + 1,
        await button("Yes. Would it always be fair?").elementHandle(),
        { timeout: 3000 }
    )
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await fits()
    await agree()
    await unfair()
    await button("Let me change my rule").click()
    const summaries = page.locator(".stage-completed > summary")
    const earlier = await summaries.allTextContents()
    await page.reload()
    assert.deepEqual(await summaries.allTextContents(), earlier)
    assert.match(await sentence.inputValue(), /whichever place gets the most first choices/)
    const steps = page.getByRole("button", { name: /^Your steps/ })
    const firstCount = page.locator('.stage-past-list [data-card="read-back"]').first()
    assert.equal(await steps.getAttribute("aria-expanded"), "false")
    assert.equal(await firstCount.isVisible(), false)
    await steps.press("Space")
    assert.equal(await steps.getAttribute("aria-expanded"), "true")
    const winnerFits = await firstCount.getByText("Pizza", { exact: true }).evaluate((winner) => {
        const summary = winner.closest("summary")
        const text = winner.getBoundingClientRect()
        return !!summary && text.width > 0 && text.right <= summary.getBoundingClientRect().right
    })
    assert(winnerFits, "A long sentence must leave room for the winner in the folded card")
    await firstCount.locator("summary").press("Space")
    await firstCount.getByText("Your rule sends them to Pizza.").waitFor()
    assert.equal(await firstCount.getByRole("button").count(), 0)
    await firstCount.locator("summary").press("Space")
    await steps.press("Enter")
    assert.equal(await firstCount.isVisible(), false)
    await sentence.fill("give 2 points for first, 1 for second")
    await button("Show me what this does").click()
    await alphabetical()
    await card.getByText("Thai got 9 points.", { exact: true }).waitFor()
    const markedTacosFits = await card.getByText("Tacos", { exact: true }).evaluateAll((places) => {
        const marked = places.filter((place) =>
            place.nextElementSibling?.textContent?.startsWith("+")
        )
        return (
            marked.length > 0 &&
            marked.every((place) => {
                const text = document.createRange()
                text.selectNodeContents(place)
                return text.getClientRects().length === 1
            })
        )
    })
    assert(markedTacosFits, "Points must stay beside a full restaurant name on the phone")
    await agree()
    await heading("The groups you've already tried").waitFor()
    await card.getByText("Fixed. Before: Pizza. Now: Tacos.", { exact: true }).waitFor()
    const seeVotes = card.getByLabel("See these votes", { exact: true })
    await seeVotes.press("Space")
    const ballots = seeVotes.locator("..").locator("figure > ul > li")
    for (const friend of ["Ana", "Ben", "Cal", "Dee", "Eli", "Fay", "Gus"]) {
        await ballots.getByText(friend, { exact: true }).waitFor()
    }
    assert.equal(await ballots.count(), 7)
    assert.deepEqual((await summaries.allTextContents()).slice(0, earlier.length), earlier)
    await button("Does it hold up on other groups?").click()
    await heading("That one's fixed. This group still trips it up.").waitFor()
    await button("Fair").click()
    await card.getByText(/Fair enough\./).waitFor()
    await keep()
    await heading("Jean-Charles de Borda, 1770").waitFor()
    await realLife()
    await card.getByText(/You started by counting only favorites.*Justin Verlander/).waitFor()
    await card
        .getByText(/you switched to giving points for second place too.*Rick Porcello/)
        .waitFor()
    await card.getByText(/Rick Porcello, 137 to 132/).waitFor()
    const evidence = card.getByRole("table", { name: "What the ballots say" })
    assert.match(
        await evidence.getByRole("row", { name: /Rick Porcello/ }).innerText(),
        /8\s+18\s+137/
    )
    assert.match(
        await evidence.getByRole("row", { name: /Justin Verlander/ }).innerText(),
        /14\s+2\s+132/
    )
    await card.getByLabel("Open two ballots", { exact: true }).click()
    await card.getByText("Ian Browne", { exact: true }).filter({ visible: true }).waitFor()
    await fits()
    await button("Verlander").click()
    await card.getByText(/The writers had your dinner problem/).waitFor()
    const completed = await summaries.allTextContents()
    await page.reload()
    await card.getByRole("link", { name: "New question" }).waitFor()
    assert.deepEqual(await summaries.allTextContents(), completed)
    await card.getByRole("link", { name: "What comes after this?" }).click()
    await page.waitForURL("/tracks/group-decisions")
    await page.getByRole("link", { name: "Seven friends, one dinner Done" }).waitFor()
    await page.getByRole("progressbar", { name: "1 of 5 done" }).waitFor()
    await page.goBack()
    await card.getByRole("link", { name: "New question" }).waitFor()

    await checkProfileReset(page)
    await page.goBack()
    await card.getByRole("link", { name: "New question" }).waitFor()
    assert.deepEqual(await summaries.allTextContents(), completed)

    await goToWords("drop the place with the fewest first choices and repeat")
    await button("Flip a coin").click()
    await card.getByText(/^Your rule sends them to /).waitFor()
    await page.goBack()
    await card.getByRole("link", { name: "New question" }).waitFor()
    assert.deepEqual(await summaries.allTextContents(), completed)
    await page.goForward()
    await card.getByText(/^Your rule sends them to /).waitFor()

    await goToWords("the place that beats every other place head to head")
    const cycle = card.getByLabel("What should happen then?")
    const fallback = "If no place beats every other, pick the one with the most first choices."
    await cycle.fill(fallback)
    await page.reload()
    await cycle.waitFor()
    assert.equal(await cycle.inputValue(), fallback)
    await button("Add this to my sentence").click()
    await alphabetical()
    await card.getByText(/^Your rule sends them to /).waitFor()

    await goToWords("pick the place nobody hates, ties by alphabet")
    await heading("Which did you mean?").waitFor()
    await card.getByText("Cross out Pizza. Move the other choices up.").waitFor()
    await card.getByText("Both pick Thai here, but not on every set of votes.").waitFor()
    await button("Keep crossing out the least-liked place").click()
    await card.getByText("Your rule sends them to Thai.").waitFor()
    await fits()

    await goToWords("Choose dinner by the weather")
    await heading("I got stuck on your sentence.").waitFor()
    await card.locator("q").getByText("Choose dinner by the weather", { exact: true }).waitFor()
    await card.getByText("New sentences need the internet, and this device is offline.").waitFor()
    await sentence.fill("Go wherever the fewest people put it last")
    await button("Try these words").click()
    await alphabetical()
    await card.getByText("Your rule sends them to Thai.").waitFor()

    await goToWords("the place that beats every other place head to head")
    await card
        .getByLabel("What should happen then?")
        .fill("If nobody beats every other place, pick the one that comes first alphabetically.")
    await button("Add this to my sentence").click()
    await card.getByText("I followed the comparisons but lost you after that.").waitFor()
    await button("Work it out step by step instead").click()
    await card.getByText("If no place beats all the others, what should we count?").waitFor()

    await page.evaluate(() => localStorage.clear())
    await page.goto("/labs/fair-elections")
    await button("I'd rather work it out step by step").click()
    await heading("Write the steps").waitFor()
    await button("Give points by choice").click()
    await card.getByRole("spinbutton", { name: "1st choice" }).fill("1")
    await card.getByLabel("If places tie").selectOption("alphabetical")
    await page.reload()
    assert.equal(await card.getByRole("spinbutton", { name: "1st choice" }).inputValue(), "1")
    await button("Try these steps").click()
    await card.getByText("Your rule sends them to Pizza.").waitFor()
    await fits()
    console.log(
        "Offline dinner: six sentences, keyboard history, repair, the real vote, reload, browser back and forward, and the step editor"
    )
}

async function checkProfileReset(page) {
    const testKeys = async () =>
        page.evaluate(() => {
            const read = (store) =>
                Object.fromEntries(
                    Object.keys(store)
                        .filter((key) => key.startsWith("reframe:"))
                        .map((key) => [key, store.getItem(key)])
                )
            return { local: read(localStorage), session: read(sessionStorage) }
        })

    await page.getByRole("link", { name: "Your profile" }).click()
    await page.waitForURL("/you")
    assert.equal(await page.getByLabel("Username").inputValue(), "demo account")
    assert.equal(await page.getByLabel("Username").isDisabled(), true)
    await page.getByText("1 question finished", { exact: true }).waitFor()
    await page.getByText("35 XP", { exact: true }).waitFor()
    await page.getByText("Level 1", { exact: true }).waitFor()
    await page.getByText("1 day in a row", { exact: true }).waitFor()
    await page.getByText("Snag 2", { exact: true }).waitFor()
    await page.getByText("You 0", { exact: true }).waitFor()
    await page.getByText("Jean-Charles de Borda", { exact: true }).waitFor()
    await page.getByText(/give 2 points for first, 1 for second/).waitFor()

    await page.evaluate(() => {
        localStorage.setItem("reframe:future-key", "keep for Undo")
        localStorage.setItem("other-app:preferences", "keep through reset")
    })
    const before = await testKeys()
    assert.ok(Object.keys(before.session).some((key) => key.startsWith("reframe:dinner-entry:")))
    const reset = page.getByRole("button", { name: "Start over", exact: true })
    const dialog = page.getByRole("dialog", { name: "Start over?" })
    await reset.press("Space")
    await dialog.getByRole("button", { name: "Cancel" }).press("Enter")
    assert.deepEqual(await testKeys(), before)
    await reset.press("Enter")
    await dialog.getByRole("button", { name: "Clear progress" }).press("Enter")
    for (const text of [
        "0 questions finished",
        "0 XP",
        "Level 0",
        "0 days in a row",
        "Snag 0",
        "You 0",
        "Finish a question to save your first idea."
    ]) {
        await page.getByText(text, { exact: true }).waitFor()
    }
    assert.deepEqual(await testKeys(), { local: {}, session: {} })
    assert.equal(
        await page.evaluate(() => localStorage.getItem("other-app:preferences")),
        "keep through reset"
    )

    await page.getByRole("button", { name: "Undo", exact: true }).press("Enter")
    await page.getByText("35 XP", { exact: true }).waitFor()
    await page.getByText("1 question finished", { exact: true }).waitFor()
    assert.deepEqual(await testKeys(), before)
    console.log(
        "Offline profile: earned dinner stats, confirmed full reset, and restored drafts with Undo"
    )
}
