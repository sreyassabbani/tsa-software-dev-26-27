import assert from "node:assert/strict"
import { checkClassroom } from "./check-classroom.mjs"

export async function checkFollowUp(page) {
    await page.getByRole("link", { name: "Try one more situation", exact: true }).click()
    await page.waitForURL("/follow-up")
    await page.setViewportSize({ width: 320, height: 700 })
    await page.getByRole("heading", { name: "Publish the festival shortlist" }).waitFor()
    const publish = page.getByRole("button", { name: "Publish sample notice" })
    assert.equal(await publish.isEnabled(), false)
    assert.equal(await page.getByRole("heading", { name: "What the public saw" }).count(), 0)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)

    await page.getByRole("textbox", { name: "Public code for P17" }).fill("p63")
    assert.equal(
        await page.getByRole("textbox", { name: "Public code for P17" }).inputValue(),
        "P63"
    )
    await page.getByRole("checkbox", { name: "Send this code privately to P17" }).press("Space")
    const reason = "The old program names the person with code P17."
    await page.getByRole("textbox", { name: "What made you decide?" }).fill(reason)
    await publish.press("Enter")
    await page.getByText(/None of the published codes matched/).waitFor()
    await page.getByText(/Received P63 privately/).waitFor()
    assert.equal(await page.getByText("Could confirm they advanced.").count(), 2)
    await page.reload()
    await page.getByText(reason, { exact: true }).waitFor()

    await page.getByRole("link", { name: "See your learning record" }).click()
    await page.waitForURL("/review")
    await page.getByRole("heading", { name: "What you noticed" }).waitFor()
    await page.getByText(/Published P63 for P17 and sent a private slip/).waitFor()
    await page.getByText("The two slips were printed from one original.", { exact: true }).waitFor()
    await page.getByText("Slip on the case", { exact: true }).first().waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await page.setViewportSize({ width: 1440, height: 900 })
    const print = page.getByRole("button", { name: "Print or save a PDF" })
    await print.waitFor()
    await page.emulateMedia({ media: "print" })
    assert.equal(await print.isVisible(), false)
    const pdf = await page.pdf()
    assert.ok(pdf.length > 1000, "The learning record should print to a PDF")
    await page.emulateMedia({ media: "screen" })
    await checkClassroom(page, reason)
    await page.getByRole("link", { name: "Home", exact: true }).click()

    const path = page.getByRole("region", { name: "Your practice path" })
    await page.getByRole("link", { name: "See your learning record", exact: true }).waitFor()
    assert.equal(await path.getByText("Complete", { exact: true }).count(), 4)
    await page.getByRole("button", { name: "Start fresh" }).click()
    await path.getByText("Up next", { exact: true }).waitFor()
    assert.equal(await path.getByText("Complete", { exact: true }).count(), 0)
    await page.getByRole("button", { name: "Undo" }).click()
    await page.getByRole("link", { name: "See your learning record", exact: true }).click()
    await page.getByText(reason, { exact: true }).waitFor()

    await page.getByRole("link", { name: "Home", exact: true }).click()
    await page.getByRole("link", { name: "Review your practice" }).click()
    console.log("Offline festival and learning record: first choice, reload, print and reset/undo")
}
