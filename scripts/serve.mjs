import { createReadStream, existsSync, statSync } from "node:fs"
import http from "node:http"
import { networkInterfaces } from "node:os"
import { extname, isAbsolute, join, normalize, relative, resolve } from "node:path"

const clientDir = resolve("dist/client")
const shellPath = join(clientDir, "_shell.html")
const port = Number(process.env.PORT ?? 3000)

const mimeTypes = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2"
}

if (!existsSync(shellPath)) {
    console.error("Missing dist/client/_shell.html. Run `bun run build` first.")
    process.exit(1)
}

function insideClientDir(candidate) {
    const rel = relative(clientDir, candidate)
    return rel !== "" && !rel.startsWith("..") && !isAbsolute(rel)
}

const server = http.createServer((req, res) => {
    let reqPath
    try {
        reqPath = decodeURIComponent((req.url ?? "/").split("?")[0] ?? "/")
    } catch {
        res.writeHead(400)
        res.end("Bad Request")
        return
    }
    const rel = reqPath === "/" ? "/index.html" : reqPath
    let target = join(clientDir, normalize(rel))
    if (!insideClientDir(target)) {
        res.writeHead(403)
        res.end("Forbidden")
        return
    }
    if (!existsSync(target) || statSync(target).isDirectory()) {
        target = shellPath
    }
    const ext = extname(target)
    const isVolatile =
        target === shellPath ||
        target.endsWith("sw.js") ||
        ext === ".html" ||
        ext === ".webmanifest"
    res.writeHead(200, {
        "Content-Type": mimeTypes[ext] ?? "application/octet-stream",
        "Cache-Control": isVolatile ? "no-cache" : "public, max-age=31536000, immutable"
    })
    if (req.method === "HEAD") {
        res.end()
        return
    }
    createReadStream(target).pipe(res)
})

server.listen(port, "0.0.0.0", () => {
    console.log(`Serving REFRAME from ${clientDir}:`)
    console.log(`  Local: http://127.0.0.1:${port}/`)
    for (const addrs of Object.values(networkInterfaces())) {
        for (const addr of addrs ?? []) {
            if (addr.family === "IPv4" && !addr.internal) {
                console.log(`  LAN:   http://${addr.address}:${port}/`)
            }
        }
    }
})
