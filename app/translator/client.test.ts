import { expect, test } from "bun:test"
import { translate } from "./client"

test("reports that there is no model until the service exists", async () => {
    expect(await translate("secret-messages", "write it backwards")).toEqual({
        kind: "unavailable",
        reason: "no-model"
    })
})
