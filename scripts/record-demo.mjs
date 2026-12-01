import assert from "node:assert/strict"
import { mkdirSync, rmSync } from "node:fs"
import { resolve } from "node:path"
import { chromium } from "playwright"
import { previewBuilt } from "./preview-built.mjs"

// Walks the dinner question at a reading pace and saves a phone-sized video for the team to
// narrate and trim. DEMO_PACE=0 runs it at full speed while fixing selectors.
const rawPace = process.env.DEMO_PACE
const pace = rawPace === undefined || rawPace.trim() === "" ? 1 : Number(rawPace)
assert.ok(
    Number.isFinite(pace) && pace >= 0,
    `DEMO_PACE must be a non-negative number, got ${rawPace}`
)

const size = { width: 390, height: 844 }
const rawDir = resolve("recordings/raw")
const output = resolve("recordings/dinner-demo.webm")
const failurePath = resolve("recordings/failure.png")

process.env.TRANSLATOR_ADAPTERS = ""
const server = await previewBuilt({ host: "127.0.0.1", port: 0 })
const startedAt = Date.now()

try {
    const baseURL = server.resolvedUrls.local[0]
    assert.ok(baseURL, "Vite preview must provide a local URL")
    rmSync(rawDir, { recursive: true, force: true })
    mkdirSync(rawDir, { recursive: true })
    const browser = await chromium.launch()
    try {
        const context = await browser.newContext({
            baseURL,
            viewport: size,
            recordVideo: { dir: rawDir, size }
        })
        context.setDefaultTimeout(20_000)
        const page = await context.newPage()
        const pageErrors = []
        page.on("pageerror", (error) => pageErrors.push(error.message))
        try {
            await walkDinner(page)
            assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join("; ")}`)
        } catch (error) {
            const card = page.locator("[data-active]")
            console.error(await card.ariaSnapshot().catch(() => "(no active card)"))
            await page.screenshot({ path: failurePath }).catch(() => {})
            throw error
        } finally {
            await context.close()
        }
        // Keep the last complete recording if the walkthrough stopped early.
        await page.video()?.saveAs(output)
        await page.video()?.delete()
        rmSync(failurePath, { force: true })
    } finally {
        await browser.close()
        rmSync(rawDir, { recursive: true, force: true })
    }
    console.log(`Recorded ${Math.round((Date.now() - startedAt) / 1000)}s of the dinner question`)
    console.log(output)
} finally {
    await server.close()
}

async function walkDinner(page) {
    // Finished cards stay on the page, so every control is looked up in the one being answered.
    const card = page.locator("[data-active]")
    const button = (name) => card.getByRole("button", { name }).first()
    const pause = (ms) => page.waitForTimeout(ms * pace)
    const read = async (locator, ms = 2500) => {
        await locator.first().waitFor()
        await locator.first().scrollIntoViewIfNeeded()
        await pause(ms)
    }
    const tap = async (name, ms = 600) => {
        const target = button(name)
        await target.scrollIntoViewIfNeeded()
        await pause(ms)
        await target.click()
    }
    const write = async (words) => {
        const box = card.getByRole("textbox").first()
        await box.scrollIntoViewIfNeeded()
        await box.fill("")
        await box.pressSequentially(words, { delay: 45 * pace })
        await pause(800)
    }
    const result = card.getByText(/^Your rule sends them to /)
    const groupResult = card.getByText(/^Your rule sends this group to /)

    await page.goto("/labs/fair-elections")
    await read(card.getByRole("heading", { name: /seven friends/i }), 3500)

    const firstChoice = card
        .getByRole("group", { name: /where would you send them/i })
        .getByRole("button", { name: "Pizza", exact: true })
    await read(firstChoice, 1500)
    await firstChoice.click()
    await read(card.getByText("Why Pizza? Say it so anyone could follow it."), 1500)

    await write("whichever place gets the most first choices")
    await tap(/show me what th(at|is) does/i)
    await read(card.getByRole("heading", { name: /two places end up even/i }))
    await tap(/alphabet/i)
    await read(result, 3500)
    await tap(/^yes\b/i)
    await read(card.getByRole("heading").first(), 1200)
    await read(groupResult, 3000)
    await tap(/^not fair/i)
    await pause(2500)
    await tap(/change my rule/i)

    await pause(1200)
    await write("give 2 points for first, 1 for second")
    await tap(/show me what th(at|is) does/i)
    await read(card.getByRole("heading", { name: /two places end up even/i }))
    await tap(/alphabet/i)
    await read(result, 3500)
    await tap(/^yes\b/i)
    await read(card.getByText(/^Fixed\./), 3500)
    await tap(/hold up on other groups/i)
    await read(card.getByRole("heading").first(), 1200)
    await read(groupResult, 3000)
    await tap(/^fair$/i)
    await pause(2500)
    await tap(/^keep it/i)
    await read(card.getByRole("heading", { name: /borda/i }), 4000)
    await tap(/real life/i)
    await read(card.getByText(/Justin Verlander/).first(), 4000)
    await read(card.getByRole("table").first(), 4000)
    await tap(/^verlander$/i, 1500)
    await read(card.getByText(/had your dinner problem/i), 4000)
}
