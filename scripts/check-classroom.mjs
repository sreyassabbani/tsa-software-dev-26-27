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
        {
            name: "festival-only.json",
            mimeType: "application/json",
            buffer: Buffer.from(
                JSON.stringify({
                    format: second.format,
                    version: second.version,
                    festival: {
                        ...second.festival,
                        reason: "Only this later response is in the file."
                    }
                })
            )
        },
        { name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{}") }
    ])
    await page.getByText(/3 records added.*1 file could not be read/).waitFor()
    const selector = page.getByLabel("Case or pair to compare")
    await selector.selectOption("recap-editions")
    const recordOne = page.getByRole("listitem").filter({
        has: page.getByRole("heading", { name: "Record 1", exact: true })
    })
    await recordOne.getByRole("heading", { name: "Weekend recap · edition 1" }).waitFor()
    await recordOne.getByRole("heading", { name: "Weekend recap · edition 2" }).waitFor()
    await recordOne.getByText("Earlier post uses the knight badge.", { exact: true }).waitFor()

    await selector.selectOption("recap-to-festival")
    await recordOne.getByText(originalReason, { exact: true }).waitFor()
    await recordOne
        .getByText("I changed the comet because Jules uses it in the public post.", { exact: true })
        .waitFor()
    await page
        .getByRole("listitem")
        .filter({
            has: page.getByRole("heading", { name: "Record 3", exact: true })
        })
        .getByText("This record has no response for this case.")
        .waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)

    await selector.selectOption("festival")
    await page.getByText(originalReason, { exact: true }).waitFor()
    await page.getByText(second.festival.reason, { exact: true }).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await page.getByRole("button", { name: "Remove record 2" }).click()
    assert.equal(await page.getByText(second.festival.reason, { exact: true }).count(), 0)
    await page.reload()
    await input.waitFor()
    assert.equal(await page.getByLabel("Case or pair to compare").count(), 0)
    await page.getByRole("link", { name: "Open the learning record", exact: true }).click()
    await page.getByText(originalReason, { exact: true }).waitFor()
    console.log(
        "Offline classroom: export, import, compare cases and pairs, remove and clear on reload"
    )
}
