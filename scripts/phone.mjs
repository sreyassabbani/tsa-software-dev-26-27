// Serves the production build to a phone over HTTPS on our tailnet.
// HTTPS matters: iOS only runs the service worker (offline mode) in a secure
// context, and a plain LAN address like http://192.168.x.x isn't one.
// `tailscale serve` runs in the foreground, so Ctrl-C removes it again.
import { execFileSync, spawn } from "node:child_process"
import { preview } from "vite"

const httpsPort = 8443
const previewPort = 4173

function tailnetName() {
    try {
        const status = JSON.parse(
            execFileSync("tailscale", ["status", "--json"], { encoding: "utf8" })
        )
        return status.Self?.DNSName?.replace(/\.$/, "")
    } catch {
        return undefined
    }
}

const name = tailnetName()
if (!name) {
    console.error(
        "Tailscale isn't running here. Start it, or use `bun run dev --host` for a quick look without offline mode."
    )
    process.exit(1)
}

const server = await preview({
    preview: {
        host: "127.0.0.1",
        port: previewPort,
        strictPort: true,
        open: false,
        // Vite rejects unknown Host headers; allow only our tailnet name.
        allowedHosts: [name]
    }
})
const serve = spawn(
    "tailscale",
    ["serve", `--https=${httpsPort}`, `http://127.0.0.1:${previewPort}`],
    // Its own process group: the tailscale CLI can be a shell wrapper that
    // doesn't pass signals on, so stopping has to reach the whole group.
    { stdio: ["ignore", "ignore", "inherit"], detached: true }
)

console.log(`
On the phone (signed in to the same tailnet), open in Safari:

    https://${name}:${httpsPort}/

Then Share → Add to Home Screen, with "Open as Web App" on.
Launch it from the icon once while online, so it caches itself.
Ctrl-C here stops serving; the installed app keeps working offline.
`)

const stop = async () => {
    process.kill(-serve.pid, "SIGINT")
    await server.close()
    process.exit(0)
}
process.on("SIGINT", stop)
process.on("SIGTERM", stop)
serve.on("exit", (code) => {
    if (code !== 0 && code !== null) {
        console.error(`tailscale serve exited with ${code}`)
        void server.close().then(() => process.exit(1))
    }
})
