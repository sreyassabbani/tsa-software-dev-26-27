import { networkInterfaces } from "node:os"
import { previewBuilt } from "./preview-built.mjs"

const host = process.env.REFRAME_HOST ?? "0.0.0.0"
const port = Number(process.env.PORT ?? 3000)
const server = await previewBuilt({ host, port, liveTranslator: true })

console.log("Serving the built Reframe demo:")
for (const url of server.resolvedUrls?.local ?? []) console.log(`  Local: ${url}`)
if (host === "0.0.0.0") {
    for (const addresses of Object.values(networkInterfaces())) {
        for (const address of addresses ?? []) {
            if (address.family === "IPv4" && !address.internal) {
                console.log(`  LAN:   http://${address.address}:${port}/`)
            }
        }
    }
}
