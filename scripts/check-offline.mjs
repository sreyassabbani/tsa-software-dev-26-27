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
        await readingProof.evaluate(() => {
            localStorage.removeItem("reframe:progress:v1")
            localStorage.removeItem("reframe:secret-messages:used-pads")
        })
        await readingProof.close()

        page = await context.newPage()
        for (const [path, text] of [
            ["/", "Where should we eat?"],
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
        await page.getByRole("link", { name: /About Reframe/ }).click()
        await page.waitForURL("/about")
        await page.goBack()
        await page.waitForURL("/")
        const dinnerWords = "Let everyone explain their choices."
        await page.getByLabel("How would you decide? Say it in your own words.").fill(dinnerWords)
        await page.getByRole("button", { name: "Continue" }).click()
        await page.waitForURL(
            (url) =>
                url.pathname === "/labs/fair-elections" &&
                url.searchParams.get("words") === dinnerWords
        )
        await page.goto("/")
        console.log("Offline navigation: missing route → / → /about → /")
        await page.getByRole("link", { name: /Hide the party location/ }).click()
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
        await page.getByRole("link", { name: /watched letter/ }).click()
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
        await checkDinner(page)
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

async function checkDinner(page) {
    const button = (name) => page.getByRole("button", { name, exact: true })
    const heading = (name) => page.getByRole("heading", { name, exact: true })
    const sentence = page.getByLabel(/How would you decide/)
    const continueReading = async () => {
        await heading("Here’s your rule as I read it").waitFor()
        await heading("Is this what you meant?").waitFor()
        assert.equal(
            await page.evaluate(() => document.documentElement.scrollWidth),
            390,
            "Dinner read-back must fit at 390px"
        )
    }

    await page.goto("/")
    await sentence.fill("whichever place gets the most first choices")
    await button("Continue").click()
    await heading("One detail is missing").waitFor()
    await button("Use alphabetical order").click()
    await continueReading()
    await page.getByText(/^Your rule picks Pizza(?: with \d+ points)?\.$/).waitFor()
    await button("Yes, try it").click()
    await heading("Is that fair?").waitFor()
    await button("It seems unfair").click()
    const checks = page.getByRole("region", { name: "Votes you’ve already tried" })
    await checks.getByText("✗ Picks a different place").waitFor()
    await button("Change my rule").click()
    await page.reload()
    assert.match(await sentence.inputValue(), /whichever place gets the most first choices/)
    await sentence.fill("give 2 points for first, 1 for second")
    await button("Read it back").click()
    await button("Use alphabetical order").click()
    await continueReading()
    const markedTacosFits = await page.getByText("Tacos", { exact: true }).evaluateAll((places) => {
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
    const thaiResult = page.getByText("Your rule picks Thai with 9 points.")
    for (const visible of [thaiResult, heading("Is this what you meant?"), button("Yes, try it")]) {
        const box = await visible.boundingBox()
        assert(
            box && box.y >= 0 && box.y + box.height <= 844,
            "Dinner result must fit on the phone"
        )
    }
    await button("Yes, try it").click()
    await checks.getByText("✓ Picks the same place").waitFor()
    assert.match(
        await checks.locator("dl").innerText(),
        /Before the change\s+Pizza\s+With your rule now\s+Tacos/
    )
    await checks.getByText("See these votes", { exact: true }).click()
    await checks.getByText("3 friends chose this order").waitFor()
    await checks.getByText("See these votes", { exact: true }).click()
    await button("See who tried a rule like yours").click()
    await page.getByRole("heading", { name: /Jean-Charles de Borda/ }).waitFor()
    await button("Try it on a real vote").click()
    await heading("Same ballots. Who wins?").waitFor()
    await page.reload()
    await heading("Same ballots. Who wins?").waitFor()
    await heading("Which result would you defend to the pitchers?").waitFor()
    const results = page.locator("article dl").first()
    assert.match(await results.innerText(), /Your first rule\s+Justin Verlander/)
    assert.match(await results.innerText(), /Your final rule\s+Rick Porcello/)
    assert.match(await results.innerText(), /Official winner\s+Rick Porcello/)
    const evidence = page.getByRole("table", { name: "What the ballots say" })
    assert.match(
        await evidence.getByRole("row", { name: /Rick Porcello/ }).innerText(),
        /8\s+18\s+137/
    )
    assert.match(
        await evidence.getByRole("row", { name: /Justin Verlander/ }).innerText(),
        /14\s+2\s+132/
    )
    assert.equal(await page.getByText(/The writers faced the same choice/).count(), 0)
    await page.getByText("Open two ballots").click()
    await page.getByText("Ian Browne", { exact: true }).filter({ visible: true }).waitFor()
    await button("Justin Verlander").click()
    await page.getByText(/The writers faced the same choice/).waitFor()
    await page.getByText("See all 30 ballots").click()
    assert.equal(
        await page.getByText("Roch Kubatko", { exact: true }).filter({ visible: true }).count(),
        2
    )

    const goToWords = (words) =>
        page.goto(`/labs/fair-elections?words=${encodeURIComponent(words)}`)

    await goToWords("drop the place with the fewest first choices and repeat")
    await button("Use alphabetical order").click()
    await continueReading()
    await button("Yes, try it").click()
    const unfair = button("It seems unfair")
    await unfair.or(button("See who tried a rule like yours")).waitFor()
    if (await unfair.isVisible()) await unfair.click()
    await button("Change my rule").click()
    await sentence.fill("give 2 points for first, 1 for second")
    await button("Read it back").click()
    await button("Use alphabetical order").click()
    await continueReading()
    await button("Yes, try it").click()
    await button("See who tried a rule like yours").click()
    await button("Try it on a real vote").click()
    await page.getByText(/Both of your rules pick/).waitFor()
    await button("Rick Porcello").click()
    await page
        .getByRole("list", { name: "Imagined ballot changes" })
        .getByText("Tim Brown")
        .waitFor()

    await goToWords("drop the place with the fewest first choices and repeat")
    await button("Flip a coin").click()
    await continueReading()
    await goToWords("the place that beats every other place head to head")
    await page
        .getByLabel(
            "What if every place loses to at least one other place? How should we pick then?"
        )
        .fill("If no place beats every other, pick the one with the most first choices.")
    await button("Add this to my rule").click()
    await button("Use alphabetical order").click()
    await continueReading()
    await goToWords("pick the place nobody hates, ties by alphabet")
    await heading("Which did you mean?").waitFor()
    await page.getByText("Cross out Pizza. Move the other choices up.").waitFor()
    const countAgain = page.getByRole("region", { name: "Second reading" })
    await countAgain.getByText("(removed)", { exact: true }).first().waitFor({ state: "attached" })
    await page.getByText("Both pick Thai on these votes.").waitFor()
    await button("Cross off the most last choices").click()
    await continueReading()

    const fallbackSentence = "Choose dinner by the weather"
    await goToWords(fallbackSentence)
    await heading("We couldn’t read your rule").waitFor()
    const editSentence = page.getByLabel("Edit your sentence")
    assert.equal(await editSentence.inputValue(), fallbackSentence)
    await editSentence.fill("Go wherever the fewest people put it last")
    await button("Try again").click()
    await button("Use alphabetical order").click()
    await continueReading()
    await page.getByText("Your rule picks Thai.", { exact: true }).waitFor()

    await goToWords("the place that beats every other place head to head")
    await page
        .getByLabel(
            "What if every place loses to at least one other place? How should we pick then?"
        )
        .fill("If nobody beats every other place, pick the one that comes first alphabetically.")
    await button("Add this to my rule").click()
    await heading("We couldn’t read your rule").waitFor()
    assert.match(await editSentence.inputValue(), /if nobody beats every other place/i)
    await button("Work it out by hand").click()
    await heading("Write the steps").waitFor()
    await page.getByText("If no place beats all the others, what should we count?").waitFor()

    await page.evaluate(() => localStorage.clear())
    await page.goto("/")
    await page.getByRole("link", { name: "Work it out by hand instead" }).click()
    await heading("Write the steps").waitFor()
    await button("Give points by choice").click()
    await page.getByRole("spinbutton", { name: "1st choice" }).fill("1")
    await page.getByLabel("If places tie").selectOption("alphabetical")
    await page.reload()
    assert.equal(await page.getByRole("spinbutton", { name: "1st choice" }).inputValue(), "1")
    await button("Try these steps").click()
    await continueReading()
    await page.getByText(/^Your rule picks Pizza(?: with \d+ points)?\.$/).waitFor()
    console.log(
        "Offline dinner: home, all five rehearsals, objection, repair, pinned check, history, baseball, and steps by hand"
    )
}
