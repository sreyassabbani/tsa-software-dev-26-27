import assert from "node:assert/strict"
import { chromium } from "playwright"
import { preview } from "vite"

const server = await preview({
    preview: { host: "127.0.0.1", port: 0, open: false }
})

try {
    const baseUrl = server.resolvedUrls.local[0]
    assert.ok(baseUrl, "Vite preview must provide a local URL")
    const browser = await chromium.launch()

    try {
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

        page = await context.newPage()
        for (const [path, text] of [
            ["/", "Can you keep a telegram secret?"],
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
        await page.getByRole("link", { name: /Secret Messages/ }).click()
        await page.getByRole("button", { name: /Hide this location/ }).click()
        await page.getByRole("button", { name: "Row 1, column 1" }).click()
        await page.getByRole("button", { name: "Row 2, column 2" }).press("Space")
        await page.getByRole("button", { name: /Tell Jules & pass/ }).click()
        const original = await page
            .getByRole("img", { name: /Drawn mark/ })
            .getAttribute("aria-label")
        await page.getByRole("button", { name: /Pass Saturday/ }).click()
        await page.getByText(/You used the same mark both days/).waitFor()
        assert.equal(await page.getByRole("img", { name: original, exact: true }).count(), 2)
        await page.getByRole("button", { name: "Revise my plan" }).click()
        await page.getByRole("button", { name: "Use a word instead" }).click()
        await page.getByLabel("Your secret word").fill("nova")
        await page.getByRole("button", { name: /Pass Saturday/ }).click()
        await page.getByText("Saturday → doesn’t know this mark").waitFor()
        await page.getByRole("button", { name: "Revise my plan" }).click()
        await page.getByRole("checkbox", { name: /Tell Jules/ }).check()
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
        await page.getByRole("link", { name: "Pick a challenge" }).click()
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
            ["/labs/fair-elections", "Choose how to count the votes"],
            ["/labs/torn-qr", "Get 4 bits through a smudge"],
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
                // Telegram resumes the draft created on the first visit.
                if (path !== "/versus" && (path !== "/labs/telegram" || width === 320)) {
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
        await page.getByText(/Typing a rule needs the internet/).waitFor()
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
        await page.getByRole("link", { name: "Continue Telegram" }).click()
        await page.getByRole("heading", { name: "How will you scramble it?" }).waitFor()
        assert.equal(await version.inputValue(), "W* *NT*ND TO")
        console.log(
            "Offline workbenches: 320px phone, tablet, landscape and desktop. Telegram by hand: send, break, repair, edit and reset/undo passed."
        )
        assert.deepEqual(pageErrors, [])
        console.log("External requests:", [...externalRequests].join(", ") || "none")
    } finally {
        await browser.close()
    }
} finally {
    await server.close()
}
