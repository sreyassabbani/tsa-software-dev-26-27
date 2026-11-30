import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

export async function checkClassroom(page, originalReason) {
    const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Export learning record" }).click()
    ])
    assert.equal(download.suggestedFilename(), "reframe-learning-record.json")
    const exported = await readFile(await download.path())
    const second = JSON.parse(exported.toString("utf8"))
    second.festival.reason = "I would keep the existing codes."
    await page.getByRole("link", { name: "Use it with a class", exact: true }).click()
    await page.waitForURL("/classroom")
    await page.setViewportSize({ width: 320, height: 700 })

    const input = page.getByLabel("Add learning records")
    await input.setInputFiles([
        { name: download.suggestedFilename(), mimeType: "application/json", buffer: exported },
        {
            name: "other-record.json",
            mimeType: "application/json",
            buffer: Buffer.from(JSON.stringify(second))
        },
        { name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{}") }
    ])
    await page.getByText(/2 records added.*1 files? could not be read/).waitFor()
    await page.getByLabel("Case to compare").selectOption("festival")
    await page.getByText(originalReason, { exact: true }).waitFor()
    await page.getByText(second.festival.reason, { exact: true }).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await page.getByRole("button", { name: "Remove record 2" }).click()
    assert.equal(await page.getByText(second.festival.reason, { exact: true }).count(), 0)
    await page.reload()
    await input.waitFor()
    assert.equal(await page.getByLabel("Case to compare").count(), 0)
    await page.getByRole("link", { name: "Open the learning record", exact: true }).click()
    await page.getByText(originalReason, { exact: true }).waitFor()
    console.log("Offline classroom: export, import, compare, remove and clear on reload")
}
