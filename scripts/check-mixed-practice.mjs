import assert from "node:assert/strict"
import { checkFollowUp } from "./check-follow-up.mjs"

export async function checkMixedPractice(page) {
    await page.getByRole("link", { name: "Try more situations", exact: true }).click()
    await page.waitForURL("/mix")
    await page.setViewportSize({ width: 320, height: 700 })
    const answers = [
        [
            "Return the stage light",
            "Hold the light",
            "The two slips were printed from one original."
        ],
        ["Book a replacement trip", "Choose Pier", "The five Lake voters ranked Pier next."],
        [
            "Direct the late crew",
            "Send them to the caretaker",
            "The desk closes before the bus arrives."
        ],
        [
            "Return the stage light",
            "Use bin 3",
            "The two slips for bin 3 were filled in separately."
        ],
        ["Book a replacement trip", "Choose Park", "This group of Lake voters ranked Park next."]
    ]
    const comparison = page.getByRole("heading", { name: "Which facts changed the decision?" })
    for (const [index, [heading, action, reason]] of answers.entries()) {
        await page.getByText(`Sample case ${index + 1} of 5`, { exact: true }).waitFor()
        await page.getByRole("heading", { name: heading, exact: true }).waitFor()
        const submit = page.getByRole("button", {
            name: index === 4 ? "See the comparison" : "Save decision and continue",
            exact: true
        })
        assert.equal(await comparison.count(), 0)
        assert.equal(await page.getByRole("radio").count(), 0)
        const records = page.getByRole("region", { name: "Records" }).getByRole("button")
        assert.equal(await records.count(), 3)
        assert.equal(await records.nth(1).getAttribute("aria-pressed"), "false")
        await records.nth(1).press("Space")
        assert.equal(await records.nth(1).getAttribute("aria-pressed"), "true")
        assert.equal(await submit.isEnabled(), false)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
        await page.getByRole("textbox").first().fill(action)
        assert.equal(await submit.isEnabled(), false)
        await page
            .getByRole("textbox", { name: "What in the records made you decide?" })
            .fill(reason)
        await submit.press("Enter")
        if (index === 0) {
            await page.getByText("Sample case 2 of 5", { exact: true }).waitFor()
            await page.reload()
        }
    }

    await comparison.waitFor()
    await page.getByText(/Either bin is possible/).waitFor()
    await page.getByText(/Bin 3 is supported/).waitFor()
    await page.getByText(/Pier is supported.*Park 4 and Pier 8/).waitFor()
    await page.getByText(/Park is supported.*Park 9 and Pier 3/).waitFor()
    await page.getByText(/^Send them to the caretaker\. The bus arrives/).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
    await page.setViewportSize({ width: 1440, height: 900 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1440)
    await page.reload()
    const marks = page.getByText("Records you marked", { exact: true })
    await marks.first().waitFor()
    assert.equal(await marks.count(), 5)
    await page.getByText("Slip on the case", { exact: true }).first().waitFor()
    for (const [, , reason] of answers) await page.getByText(reason, { exact: true }).waitFor()
    await checkFollowUp(page)
    await page.getByRole("link", { name: "How Reframe teaches", exact: true }).click()
    await page.waitForURL("/about")
    await page.getByRole("heading", { name: "The TSA challenge" }).waitFor()
    await page.getByRole("heading", { name: "Use it with a class" }).waitFor()
    await page.getByRole("link", { name: "Home", exact: true }).click()
    await page.getByRole("link", { name: "Review your practice", exact: true }).waitFor()
    console.log(
        "Offline mixed practice: five original decisions, paired evidence, reload, and TSA guide"
    )
}
