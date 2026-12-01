import { existsSync } from "node:fs"
import { preview } from "vite"

export function previewBuilt({ host, port, allowedHosts, liveTranslator = false }) {
    if (!existsSync("dist/client/_shell.html") || !existsSync("dist/server/server.js")) {
        throw new Error("Build Reframe first with bun run build.")
    }
    if (!liveTranslator) process.env.TRANSLATOR_ADAPTERS ??= ""
    return preview({ preview: { host, port, allowedHosts, open: false, strictPort: true } })
}
