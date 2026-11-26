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
        const context = await browser.newContext({ baseURL: baseUrl })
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
            ["/", "Invent it. Watch it get attacked. Meet who invented it first."],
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
        assert.deepEqual(pageErrors, [])
        console.log("External requests:", [...externalRequests].join(", ") || "none")
    } finally {
        await browser.close()
    }
} finally {
    await server.close()
}
