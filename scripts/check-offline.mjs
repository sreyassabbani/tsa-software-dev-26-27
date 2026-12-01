import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { chromium } from "playwright"
import { previewBuilt } from "./preview-built.mjs"

// Exercise the judging build without spending on live requests, regardless of the shell config.
process.env.TRANSLATOR_ADAPTERS = ""
process.env.TRANSLATOR_PER_MINUTE = "30"
const server = await previewBuilt({ host: "127.0.0.1", port: 0 })
const notePrompt = "How would you scramble the note?"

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
            await telegramPage
                .getByLabel(notePrompt)
                .fill(`Turn every vowel into a star on ticket ${randomUUID()}.`)
            const [response] = await Promise.all([
                telegramPage.waitForResponse(
                    (reply) =>
                        reply.url() === new URL("/api/translate", baseUrl).href &&
                        reply.request().method() === "POST"
                ),
                telegramPage.getByRole("button", { name: "What would Maya get?" }).click()
            ])
            assert.equal(response.status(), 200)
            assert.deepEqual(await response.json(), { kind: "unavailable", reason: "no-model" })
            await telegramPage.getByText(/Reading new sentences is paused/).waitFor()
            await telegramPage.getByRole("button", { name: "Can I show an example?" }).waitFor()
            console.log(
                "Connected secret note: no model keeps the sentence and offers the by-hand way"
            )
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
        await readingProof.goto("/labs/telegram")
        const maya = readingProof.getByLabel(notePrompt)
        await maya.fill("swap each letter for the next one")
        await readingProof.getByRole("button", { name: "What would Maya get?" }).click()
        const afterSteps = readingProof.getByRole("heading", {
            name: "Here's what Maya would get."
        })
        await afterSteps.waitFor()
        await readingProof.reload()
        await afterSteps.waitFor()
        await readingProof.getByRole("button", { name: "Can Maya get my note back?" }).waitFor()
        console.log("Offline local sentence survives reload: /labs/telegram")
        // Leave the later by-hand exercises with fresh drafts.
        await readingProof.goto("/")
        await readingProof.evaluate(() => {
            localStorage.removeItem("reframe:progress:v1")
            localStorage.removeItem("reframe:secret-messages:used-pads")
            localStorage.removeItem("reframe:secret-note:v1")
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
        await page.waitForURL("/tracks/group-decisions")
        await page.getByRole("link", { name: "Let me try", exact: true }).waitFor()
        await page.goto("/")
        const steps = page.getByRole("list", { name: "How Reframe works" })
        assert.deepEqual(await steps.getByRole("listitem").allTextContents(), [
            "Write it",
            "Snag breaks it",
            "Fix it",
            "Meet the inventor",
            "Try real data"
        ])
        const cards = page.getByRole("region", { name: "Pick a question" })
        const previews = page.getByRole("region", { name: "Coming soon" })
        assert.equal(
            await cards.locator('.home-card-art > svg[aria-hidden="true"]:visible').count(),
            5
        )
        assert.equal(await cards.getByRole("link", { name: / Start$/ }).count(), 5)
        assert.equal(
            await previews.locator('.home-card-art > svg[aria-hidden="true"]:visible').count(),
            2
        )
        assert.equal(
            await previews.getByRole("link", { name: /Coming soon · Preview$/ }).count(),
            2
        )
        await cards.getByRole("link", { name: "Can you hide a note? Start" }).press("Enter")
        await page.waitForURL("/tracks/secrets")
        await page
            .getByRole("heading", { level: 1, name: "Pass a note across the table" })
            .waitFor()
        await page.getByRole("link", { name: "Let me try", exact: true }).press("Enter")
        await page.waitForURL("/labs/telegram")
        await page.goto("/")
        await cards.getByRole("link", { name: "Where should we eat? Start" }).press("Enter")
        await page.waitForURL("/tracks/group-decisions")
        const opening = page.getByRole("region", { name: "Seven friends, one dinner" })
        await opening
            .getByText("Seven friends ranked three dinner spots and need to pick one.")
            .waitFor()
        await opening.getByText("About 6 min").waitFor()
        assert.deepEqual(
            await opening
                .getByRole("list", { name: "What you'll do" })
                .getByRole("listitem")
                .allTextContents(),
            ["Write your idea", "Snag tests it", "Fix it"]
        )
        await page.getByRole("heading", { name: "Voting theory" }).waitFor()
        await page.getByRole("progressbar", { name: "0 of 5 done" }).waitFor()
        const map = page.getByRole("list", { name: "Questions" })
        assert.equal(await map.getByRole("listitem").count(), 5)
        await map.getByText("Ready now", { exact: true }).waitFor()
        assert.equal(await map.getByText("Coming soon", { exact: true }).count(), 4)
        await map
            .getByText("The club picks a T-shirt, and each ballot only says yes or no.")
            .waitFor()
        assert.equal(await map.getByRole("link").count(), 0)
        for (const width of [320, 390, 768, 1280, 1440]) {
            await page.setViewportSize({ width, height: 844 })
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
        }
        await page.setViewportSize({ width: 390, height: 844 })
        const reload = await page.reload()
        assert.ok(
            reload?.fromServiceWorker(),
            "Expected an offline reload of the Voting theory map"
        )
        await page.getByRole("heading", { name: "Voting theory" }).waitFor()
        assert.equal(await map.getByText("Coming soon", { exact: true }).count(), 4)
        await opening.getByRole("link", { name: "Let me try", exact: true }).press("Enter")
        await page.waitForURL((url) => url.pathname === "/labs/fair-elections")
        await page.getByRole("heading", { name: "Where should we eat?" }).waitFor()
        console.log(
            "Offline navigation: home → Voting theory → dinner, with a readable field map at five widths"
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
            await page.goto("/labs/telegram")
            await page.getByRole("heading", { name: "Can you hide a note?" }).waitFor()
            assert.equal(
                await page.evaluate(() => document.documentElement.scrollWidth),
                width,
                `/labs/telegram overflowed at ${width}px`
            )
        }

        await page.setViewportSize({ width: 390, height: 700 })
        console.log(
            "Offline workbenches and the secret note: 320px phone, tablet, landscape and desktop"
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
        await checkSecretNote(page)
        await checkClapPatterns(page)
        await checkTreatmentComparison(page)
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
    await page.getByRole("link", { name: "Why does it still scan? Start" }).click()
    await page.waitForURL("/tracks/qr-codes")
    await page.getByRole("link", { name: "Let me try", exact: true }).click()
    await page.waitForURL("/labs/torn-qr")
    const active = page.locator("article[data-active]")
    const action = (name) => active.getByRole("button", { name, exact: true })
    const heading = (name) => active.getByRole("heading", { name, exact: true })
    const headingTitle = "Why does it still scan?"
    await heading(headingTitle).waitFor()
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 })
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    const opening = active.getByRole("textbox")
    const newSentence = "I would draw all the squares with a ruler"
    await opening.fill(newSentence)
    await action("What would my idea print?").press("Enter")
    await heading("You can keep going by hand").waitFor()
    assert.equal(await active.getByRole("textbox").inputValue(), newSentence)
    await action("Can I get a hint?").press("Enter")
    await active.getByText("Start with 1 0 1 1 and picture the full strip you’d print.").waitFor()
    await action("Can I build it by hand?").waitFor()
    await opening.fill("send it three times")
    await action("What would my idea print?").press("Enter")
    await heading("Which strip matches your idea?").waitFor()
    await page.reload()
    await action("Can I edit my words?").press("Enter")
    assert.equal(await active.getByRole("textbox").inputValue(), "send it three times")
    await active
        .getByRole("textbox")
        .fill("add one square that is 1 if there are an odd number of 1s")
    await action("What would my idea print?").press("Enter")
    await heading("Here’s what your idea prints").waitFor()
    await active
        .getByRole("group", { name: "Phone sees" })
        .getByRole("button", { name: "Square 5, 1" })
        .press("Space")
    await active
        .getByText("Spotted a change but couldn’t tell which square.", { exact: true })
        .waitFor()
    assert.equal(
        await active.getByRole("list", { name: "Possible squares" }).getByRole("listitem").count(),
        5
    )
    await action("Where would Snag’s smudge break it?").press("Enter")
    await heading("Here’s where your strip breaks").waitFor()
    await active
        .getByText("You spotted one weak spot. This smudge does something different.")
        .waitFor()
    await active.getByText("Opened the wrong message without noticing").waitFor()
    await page.reload()
    await heading("Here’s where your strip breaks").waitFor()
    await action("Can I change what I print?").press("Enter")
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
    await action("What would my strip do?").press("Enter")
    await active
        .getByRole("group", { name: "Phone sees" })
        .getByRole("button", { name: /^Square 7,/ })
        .press("Space")
    await active.getByText("Found and fixed square 7").waitFor()
    await action("Did I fix the earlier smudges?").press("Enter")
    await heading("Here are the same smudges").waitFor()
    assert.equal(await active.getByText("Fixed", { exact: true }).count(), 1)
    assert.equal(await active.getByText("Still breaks", { exact: true }).count(), 1)
    await action("What would Snag try next?").press("Enter")
    await active
        .getByText("Every one-square smudge held up. Here’s another two-square smudge.")
        .waitFor()
    await action("Who else tried this?").press("Enter")
    await heading("You found Hamming’s idea").waitFor()
    await action("Where else would this work?").press("Enter")
    await action("Can my friend flip one?").press("Enter")
    await active.getByRole("button", { name: /^Square 7,/ }).press("Space")
    await action("Which card does my idea find?").press("Enter")
    await active.getByText("Your idea found card 7.").waitFor()
    await active.getByRole("link", { name: "Can I try a printed QR code?" }).waitFor()
    await page.reload()
    await active.getByText("Your idea found card 7.").waitFor()
    await active.getByRole("link", { name: "What comes after this?" }).press("Enter")
    await page.waitForURL("/tracks/qr-codes")
    await page.getByRole("list", { name: "Questions" }).getByText("Done", { exact: true }).waitFor()
    await page.getByRole("link", { name: "See my idea", exact: true }).waitFor()
    await page.getByRole("progressbar", { name: /^1 of / }).waitFor()
    await page.emulateMedia({ reducedMotion: "no-preference" })
    console.log(
        "Offline QR: saved words and hint, noticed and missed flips, hand-built repair, inventor, card flip and map progress"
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
    const agree = () => button("Yes. Will it hold up?").click()
    const unfair = () => button("Not fair").click()
    const keep = () => button("Keep it. Who thought of it first?").click()
    const realLife = () => button("Where else could I use my count?").click()
    const fits = async () =>
        assert.equal(
            await page.evaluate(() => document.documentElement.scrollWidth),
            390,
            "Dinner trail must fit at 390px"
        )

    await page.goto("/labs/fair-elections")
    await heading("Where should we eat?").waitFor()
    await sentence.waitFor()
    const firstSentence = "Count up everyone's favorite; the place with the most votes wins."
    await sentence.fill(firstSentence)
    await button("Show me my count").click()
    await heading("What if two places end up even?").waitFor()
    await page.reload()
    await page.emulateMedia({ reducedMotion: "reduce" })
    await alphabetical()
    await page.waitForFunction(() => document.activeElement?.matches("[data-card-heading]"))
    await button("Next step").press("Space")
    await button("Back a step").press("Enter")
    await button("Show result").press("Enter")
    await card.getByText("Your count picks Pizza.").waitFor()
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
        await button("Yes. Will it hold up?").elementHandle(),
        { timeout: 3000 }
    )
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await fits()
    await agree()
    await unfair()
    await button("Can I improve my count?").click()
    const summaries = page.locator(".stage-completed > summary")
    await sentence.waitFor()
    const earlier = await summaries.allTextContents()
    await page.reload()
    await sentence.waitFor()
    assert.deepEqual(await summaries.allTextContents(), earlier)
    assert.ok((await sentence.inputValue()).startsWith(firstSentence))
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
    await firstCount.getByText("Your count picks Pizza.").waitFor()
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
    await heading("Your new count on earlier groups").waitFor()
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
    await heading("Justin Verlander gets your vote").waitFor()
    const completed = await summaries.allTextContents()
    await page.reload()
    await card.getByRole("link", { name: "New question" }).waitFor()
    assert.deepEqual(await summaries.allTextContents(), completed)
    await card.getByRole("link", { name: "What comes after this?" }).click()
    await page.waitForURL("/tracks/group-decisions")
    await page.getByRole("heading", { level: 1, name: "Voting theory" }).waitFor()
    await page.getByRole("list", { name: "Questions" }).getByText("Done", { exact: true }).waitFor()
    await page.getByRole("progressbar", { name: "1 of 5 done" }).waitFor()
    await page.goBack()
    await card.getByRole("link", { name: "New question" }).waitFor()

    await checkProfileReset(page)
    await page.goBack()
    await card.getByRole("link", { name: "New question" }).waitFor()
    assert.deepEqual(await summaries.allTextContents(), completed)

    await goToWords("drop the place with the fewest first choices and repeat")
    await button("Flip a coin").click()
    await card.getByText(/^Your count picks /).waitFor()
    await page.goBack()
    await card.getByRole("link", { name: "New question" }).waitFor()
    assert.deepEqual(await summaries.allTextContents(), completed)
    await page.goForward()
    await card.getByText(/^Your count picks /).waitFor()

    await goToWords("the place that beats every other place head to head")
    const cycle = card.getByLabel("What should happen then?")
    const fallback = "If no place beats every other, pick the one with the most first choices."
    await cycle.fill(fallback)
    await page.reload()
    await cycle.waitFor()
    assert.equal(await cycle.inputValue(), fallback)
    await button("Add this to my sentence").click()
    await alphabetical()
    await card.getByText(/^Your count picks /).waitFor()

    await goToWords("pick the place nobody hates, ties by alphabet")
    await heading("Which did you mean?").waitFor()
    await card.getByText("Cross out Pizza. Move the other choices up.").waitFor()
    await card.getByText("Both pick Thai here, but not on every set of votes.").waitFor()
    await button("Keep crossing out the least-liked place").click()
    await card.getByText("Your count picks Thai.").waitFor()
    await fits()

    await goToWords("Choose dinner by the weather")
    await heading("Try your idea by hand").waitFor()
    assert.equal(await sentence.inputValue(), "Choose dinner by the weather")
    await card.getByText("What would you do with one friend’s list?").waitFor()
    await card.getByText("I can follow more sentences when you're online.").waitFor()
    await sentence.fill("Go wherever the fewest people put it last")
    await button("Try these words").click()
    await alphabetical()
    await card.getByText("Your count picks Thai.").waitFor()

    await goToWords("the place that beats every other place head to head")
    await card
        .getByLabel("What should happen then?")
        .fill("If nobody beats every other place, pick the one that comes first alphabetically.")
    await button("Add this to my sentence").click()
    await card
        .getByText("I can compare the places, and you can choose what to count next.")
        .waitFor()
    await button("Build it by hand").click()
    await card.getByText("If no place beats all the others, what should we count?").waitFor()

    await page.evaluate(() => localStorage.clear())
    await page.goto("/labs/fair-elections")
    await button("Build it by hand").click()
    await heading("Build your count one step at a time").waitFor()
    await button("Give points by choice").click()
    await card.getByRole("spinbutton", { name: "1st choice" }).fill("1")
    await card.getByLabel("If places tie").selectOption("alphabetical")
    await page.reload()
    assert.equal(await card.getByRole("spinbutton", { name: "1st choice" }).inputValue(), "1")
    await button("Show me my count").click()
    await card.getByText("Your count picks Pizza.").waitFor()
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

/** The note to Maya, offline on a phone: by hand, stuck, broken, repaired, replayed and revealed. */
async function checkSecretNote(page) {
    const tap = (name) => page.getByRole("button", { name, exact: true }).click()
    const stepsShown = page.getByRole("heading", { name: "Here's what Maya would get." })
    const yours = () => page.getByLabel("Your scrambled words").last()
    await page.goto("/labs/telegram")
    await page.setViewportSize({ width: 390, height: 844 })
    // No translator can be reached, so the sentence stays and the by-hand way is offered.
    await page.getByLabel(notePrompt).fill("I'd draw something Maya recognizes.")
    await tap("What would Maya get?")
    await page.getByText(/You can show your idea by hand while you're offline/).waitFor()
    assert.equal(
        await page.getByLabel("How would you scramble the note?").inputValue(),
        "I'd draw something Maya recognizes."
    )
    await tap("Can I get a hint?")
    await page.getByText("What would Maya do first?", { exact: true }).waitFor()
    await tap("Can I show an example?")
    assert.equal(await page.locator("[data-given]").last().textContent(), "The birthday card")
    // One star for A, E and I: Maya can't tell them apart, and the card shows where.
    await yours().fill("TH* B*RTHD*Y C*RD")
    await tap("What would Maya get?")
    await page
        .getByRole("heading", { name: /Here's what Maya would get|What about the other letters/ })
        .waitFor()
    const leave = page.getByRole("button", { name: "Leave them as they are" })
    if (await leave.count()) await leave.click()
    await tap("Can Maya get my note back?")
    const stuck = page.getByRole("heading", { name: "Maya gets stuck at step 1." })
    await stuck.waitFor()
    await page.getByText("She sees * where you wrote E.", { exact: true }).waitFor()
    await page.getByText("Could stand for A, E or I", { exact: true }).waitFor()
    await page.reload()
    await stuck.waitFor()
    await tap("Can I change how I scramble it?")
    await yours().fill("WKH ELUWKGDB FDUG")
    await tap("What would Maya get this time?")
    await stepsShown.waitFor()
    await tap("Can Maya get my note back?")
    await tap("Could Snag read it too?")
    const read = page.getByText("I read your note.")
    await read.waitFor()
    await page.getByText(/^I counted \S+ \d+ times and tried it as /).waitFor()
    assert.equal(await page.getByRole("button", { name: "Who else had this idea?" }).count(), 0)
    const counts = page.getByRole("figure", { name: "Most common symbols in your note" })
    assert.equal(
        await counts.locator(":scope > :first-child").evaluate((el) => el.tagName),
        "FIGCAPTION"
    )
    // The same steps again: Snag says so instead of trying them again.
    await tap("Can I change how I scramble it?")
    assert.equal(await yours().inputValue(), "WKH ELUWKGDB FDUG")
    await tap("What would Maya get this time?")
    await page.getByText("These words scramble the note the same way as before.").waitFor()
    await tap("Can I change it again?")
    await tap("Can I describe my idea?")
    await page.getByLabel("How would you scramble the note?").fill("shift each letter by its place")
    await tap("What would Maya get this time?")
    // The whole note or each word: two readings wait side by side.
    await page.getByRole("heading", { name: "Which note did you mean?" }).waitFor()
    await tap("I meant way 1")
    await stepsShown.waitFor()
    await tap("Can Maya get my note back?")
    await tap("Could Snag read this version?")
    await page.getByText("I couldn't read it this time.").waitFor()
    await page.getByRole("row", { name: /Counting symbols · 1586/ }).waitFor()
    // The replay table fits the narrowest phone without sideways scrolling.
    await page.setViewportSize({ width: 320, height: 700 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload()
    await page.getByText("I couldn't read it this time.").waitFor()
    await tap("Could Snag read it with newer clues?")
    await read.waitFor()
    await page.getByText("See the years it held", { exact: true }).click()
    await page.getByText("I couldn't read your note with what I had in 1863.").waitFor()
    await page.getByText("The instructions I had").waitFor()
    // Back to one shift for every letter: the earlier clue still reads it in 1883.
    await tap("Can I change how I scramble it?")
    await page.getByLabel("How would you scramble the note?").fill("move every letter one forward")
    await tap("What would Maya get this time?")
    await stepsShown.waitFor()
    await tap("Can Maya get my note back?")
    await tap("Could Snag read this version?")
    await page.getByText("I could still read it by counting symbols.").waitFor()
    await page.getByRole("row", { name: /Everything I had · 1863/ }).waitFor()
    await page.getByRole("row", { name: /Reading your instructions · 1883/ }).waitFor()
    await tap("Who else had this idea?")
    await page.getByText("Caesar shift", { exact: true }).waitFor()
    const active = page.locator("[data-active]")
    await active.getByText("move every letter one forward", { exact: true }).waitFor()
    await active
        .getByText("Caesar moved each letter three places, and you moved yours 1 place.")
        .waitFor()
    await tap("Where would this help outside this room?")
    await tap("Can I read my hint back?")
    await active.getByText("Under the bench", { exact: true }).waitFor()
    await active.getByText("Voefs uif cfodi", { exact: true }).waitFor()
    await active.getByText("How it matches", { exact: true }).click()
    await active.getByText("Haqre gur orapu", { exact: true }).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
    await page.reload()
    await active.getByRole("link", { name: "More about secret messages" }).click()
    await page.waitForURL("**/tracks/secrets")
    await page.getByRole("list", { name: "Questions" }).getByText("Done", { exact: true }).waitFor()
    await page.goBack()
    await active.getByRole("link", { name: "New question" }).click()
    await page.waitForURL((url) => url.pathname === "/")
    await page.getByRole("link", { name: "Can you hide a note? Play again" }).waitFor()
    console.log(
        "Offline secret note: by hand → Maya stuck → shift read in 1586 → same → place survives to 1883 → replay → Caesar → geocache"
    )
}

async function checkClapPatterns(page) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/tracks/rhythm")
    await page.getByRole("link", { name: "Let me try", exact: true }).click()
    await page.waitForURL("/labs/clap-patterns")
    const active = page.locator("article[data-active]")
    const tap = (name) => active.getByRole("button", { name, exact: true }).click()
    await active.getByRole("heading", { name: "Space out three claps" }).waitFor()
    await active.getByRole("button", { name: /Beat 1/ }).click()
    await active.getByRole("button", { name: /Beat 4/ }).click()
    await active.getByRole("button", { name: /Beat 7/ }).click()
    await tap("How would I explain this for any loop?")
    await active
        .getByLabel("Your eight-beat loop is above")
        .fill("clap on the first beat then every three beats")
    await tap("Show me where the claps land")
    await tap("Yes. Do they stay even on bigger loops?")
    await active.getByText("8 beats, 3 claps: Evenly spaced.").waitFor()
    await tap("Do they still hold on 13 beats and 5 claps?")
    await active.getByText("13 beats, 5 claps: Uneven.").waitFor()
    await tap("No, let me change my steps")
    await active
        .getByLabel("Your eight-beat loop is above")
        .fill(
            "start a counter at zero add the number of claps each beat and clap when it reaches the number of beats then subtract the number of beats"
        )
    await tap("Show me where the claps land")
    await tap("Yes. Do they stay even on bigger loops?")
    await tap("Do they still hold on 13 beats and 5 claps?")
    await active.getByText("13 beats, 5 claps: Evenly spaced.").waitFor()
    await tap("Keep my steps. Who thought of this first?")
    await active.getByText(/E\. Bjorklund, 2003/).waitFor()
    await active.getByText(/Godfried Toussaint, 2005/).waitFor()
    await tap("Show me where this shows up in real life")
    await active.getByRole("heading", { name: "Here's where this shows up in real life" }).waitFor()
    await page.setViewportSize({ width: 320, height: 700 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload()
    await active.getByRole("heading", { name: "Here's where this shows up in real life" }).waitFor()
    await active.getByRole("link", { name: "What comes after this?" }).click()
    await page.waitForURL("**/tracks/rhythm")
    await page.getByRole("list", { name: "Questions" }).getByText("Done", { exact: true }).waitFor()
    await page.goBack()
    await active.getByRole("link", { name: "New question" }).click()
    await page.waitForURL((url) => url.pathname === "/")
    await page.getByRole("link", { name: /Where do claps go\?.*Play again/ }).waitFor()
    console.log(
        "Offline claps: beat circle → stride broke at 13/5 → counter held → Bjorklund/Toussaint → branches"
    )
}

async function checkTreatmentComparison(page) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/tracks/medicine")
    await page.getByRole("link", { name: "Let me try", exact: true }).click()
    await page.waitForURL("/labs/treatment-comparison")
    const active = page.locator("article[data-active]")
    const tap = (name) => active.getByRole("button", { name, exact: true }).click()
    await active.getByRole("heading", { name: "Split eight sample people" }).waitFor()
    const usualButtons = active.getByRole("button", { name: "Usual care", exact: true })
    const treatmentButtons = active.getByRole("button", { name: "New treatment", exact: true })
    for (let i = 0; i < 4; i++) await usualButtons.nth(i).click()
    for (let i = 4; i < 8; i++) await treatmentButtons.nth(i).click()
    await active
        .getByText(/Sample average:/)
        .first()
        .waitFor()
    await active
        .getByLabel("How would you explain this for any eight people?")
        .fill("put everyone in arrival order and give the first four the new treatment")
    await tap("Show me who gets picked")
    await tap("Yes. Would these steps always be fair?")
    await active.getByText(/Measured difference: 6/).waitFor()
    await tap("No, let me change my steps")
    await active
        .getByLabel("How would you explain this for any eight people?")
        .fill(
            "separate people by category shuffle each group and give the first two in each group the new treatment"
        )
    await tap("Show me who gets picked")
    await tap("Yes. Would these steps always be fair?")
    await active
        .getByText(/Matches true difference/)
        .first()
        .waitFor()
    await tap("Keep my steps. Who thought of this first?")
    await active.getByText(/R\. A\. Fisher, 1925/).waitFor()
    await tap("Show me where this shows up in real life")
    await active.getByRole("heading", { name: "Sample crop plots" }).waitFor()
    await tap("Show me another real-world case")
    await active.getByRole("heading", { name: "Sample bibliography web pages" }).waitFor()
    await page.setViewportSize({ width: 320, height: 700 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload()
    await active.getByRole("heading", { name: "Sample bibliography web pages" }).waitFor()
    await active.getByRole("link", { name: "What comes after this?" }).click()
    await page.waitForURL("**/tracks/medicine")
    await page.getByRole("list", { name: "Questions" }).getByText("Done", { exact: true }).waitFor()
    await page.goBack()
    await active.getByRole("link", { name: "New question" }).click()
    await page.waitForURL((url) => url.pathname === "/")
    await page.getByRole("link", { name: /Did it help\?.*Play again/ }).waitFor()
    console.log(
        "Offline treatment: two trays → arrival broke (+6) → split+shuffle held → Fisher → crop plots & web pages"
    )
}
