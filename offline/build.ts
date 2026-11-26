import { createHash } from "node:crypto"
import { readdir, readFile, writeFile } from "node:fs/promises"
import { join, relative, resolve, sep } from "node:path"
import type { Plugin } from "vite"
import { PRODUCT_NAME, THEME_COLOR } from "../lib/site.ts"

const shell = "/_shell.html"
const cachePrefix = "reframe-offline-"
const manifest = {
    id: "/",
    name: PRODUCT_NAME,
    short_name: PRODUCT_NAME,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    theme_color: THEME_COLOR,
    background_color: THEME_COLOR,
    icons: [192, 512].map((size) => ({
        src: `/icons/adversary-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png"
    }))
}

export function offlineBuild(): Plugin {
    return {
        name: "reframe:offline",
        apply: "build",
        enforce: "post",
        buildApp: {
            order: "post",
            async handler(builder) {
                // TanStack writes the shell in its post-build hook, after Vite emits assets.
                const client = builder.environments.client
                if (!client) throw new Error("Offline build requires a Vite client environment")
                const out = resolve(client.config.root, client.config.build.outDir)
                await writeFile(join(out, "app.webmanifest"), JSON.stringify(manifest, null, 4))

                const entries = await readdir(out, { recursive: true, withFileTypes: true })
                const files = entries
                    .filter((entry) => entry.isFile())
                    .map((entry) => relative(out, join(entry.parentPath, entry.name)))
                    .filter((file) => file !== "sw.js")
                    .sort()
                const urls = files.map(
                    (file) => `/${file.split(sep).map(encodeURIComponent).join("/")}`
                )
                if (!urls.includes(shell)) throw new Error(`Offline shell missing: ${shell}`)

                const worker = await readFile(new URL("./worker.js", import.meta.url), "utf8")
                const hash = createHash("sha256").update(worker)
                for (const file of files) {
                    const content = await readFile(join(out, file))
                    hash.update(JSON.stringify([file, content.length])).update(content)
                }
                const build = {
                    cachePrefix,
                    cacheName: cachePrefix + hash.digest("hex").slice(0, 16),
                    shell,
                    urls
                }
                await writeFile(
                    join(out, "sw.js"),
                    worker.replace('"__OFFLINE_BUILD__"', () => JSON.stringify(build))
                )
                builder.config.logger.info(`Offline precache: ${urls.length} files`)
            }
        }
    }
}
