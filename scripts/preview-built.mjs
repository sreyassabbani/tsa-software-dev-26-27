import { existsSync } from "node:fs"
import { preview } from "vite"

export function previewBuilt({ host, port, allowedHosts }) {
    if (!existsSync("dist/client/_shell.html") || !existsSync("dist/server/server.js")) {
        throw new Error("Build Reframe first with bun run build.")
    }
    // Local judging runs with the built-in readings until the host opts into a model.
    process.env.TRANSLATOR_ADAPTERS ??= ""
    return preview({ preview: { host, port, allowedHosts, open: false, strictPort: true } })
}
