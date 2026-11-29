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
            ["/", "Could you keep a secret?"],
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
        await page.getByRole("link", { name: "Build your secret message" }).click()
        await page.getByRole("button", { name: /Hide this location/ }).click()
        await page.getByRole("button", { name: "Row 1, column 1" }).click()
        await page.getByRole("button", { name: "Row 2, column 2" }).press("Space")
        await page.getByRole("button", { name: /Tell Jules & pass/ }).click()
        const original = await page
            .getByRole("img", { name: /Drawn mark/ })
            .getAttribute("aria-label")
        await page.getByRole("button", { name: /Pass Saturday/ }).click()
        await page.getByText(/Same signal twice/).waitFor()
        assert.equal(await page.getByRole("img", { name: original, exact: true }).count(), 2)
        await page.getByRole("button", { name: "Revise my plan" }).click()
        await page.getByRole("button", { name: "Use a word instead" }).click()
        await page.getByLabel("Your secret word").fill("nova")
        await page.getByRole("button", { name: /Pass Saturday/ }).click()
        await page.getByText("Saturday → no matching entry").waitFor()
        await page.getByRole("button", { name: "Revise my plan" }).click()
        await page.getByRole("checkbox", { name: /Tell Jules/ }).check()
        await page.getByRole("button", { name: /Pass Saturday/ }).click()
        await page
            .getByText(/No exact repeat/)
            .first()
            .waitFor()
        await page.getByText("Previous attempt").click()
        await page.locator("details").getByText("Saturday → no matching entry").waitFor()
        await page.getByRole("button", { name: "Open the archive" }).click()
        await page.getByRole("heading", { name: "A key on paper." }).waitFor()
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
        await page.getByRole("heading", { name: "The weekend recap." }).waitFor()
        await page.emulateMedia({ reducedMotion: "reduce" })
        await page.goto("/story")
        await page.getByText(/Jules messaged you privately/).waitFor()
        assert.equal(await page.getByRole("button", { name: "Pause", exact: true }).count(), 0)
        console.log("Offline meetup: unreadable → linked → revised → archive → story edit")
        assert.deepEqual(pageErrors, [])
        console.log("External requests:", [...externalRequests].join(", ") || "none")
    } finally {
        await browser.close()
    }
} finally {
    await server.close()
}
