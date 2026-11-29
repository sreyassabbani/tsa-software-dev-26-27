/**
 * One OpenCode server, started on first use and reached only from this machine. It
 * runs with `--stdio`, so it stops when the app server does, however that happens.
 */
import { spawn } from "node:child_process"
import { randomBytes } from "node:crypto"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

export type OpencodeServer = {
    readonly url: string
    readonly authorization: string
    /** An empty folder for sessions, so no project is read. */
    readonly directory: string
}

export type OpencodeHost = {
    readonly start: () => Promise<OpencodeServer>
    readonly stop: () => void
}

export function opencodeHost(command = "opencode", startMs = 20_000): OpencodeHost {
    let running: Promise<OpencodeServer> | undefined
    let end = () => {}

    async function launch(): Promise<OpencodeServer> {
        const directory = await mkdtemp(join(tmpdir(), "translator-opencode-"))
        const env = Object.fromEntries(
            Object.entries(process.env).filter(([name]) => !name.startsWith("OPENCODE_"))
        )
        const password = randomBytes(24).toString("hex")
        const child = spawn(
            command,
            ["serve", "--hostname", "127.0.0.1", "--port", "0", "--stdio"],
            {
                cwd: directory,
                env: {
                    ...env,
                    XDG_CONFIG_HOME: directory,
                    OPENCODE_SERVER_PASSWORD: password,
                    OPENCODE_DISABLE_CLAUDE_CODE: "1",
                    OPENCODE_DISABLE_PROJECT_CONFIG: "1"
                },
                stdio: ["pipe", "pipe", "ignore"]
            }
        )
        end = () => {
            running = undefined
            child.stdin.end()
            child.kill()
        }
        return new Promise((resolve, reject) => {
            let output = ""
            const gone = (error: Error) => {
                clearTimeout(timer)
                running = undefined
                void rm(directory, { recursive: true, force: true })
                reject(error)
            }
            // A start that hangs would otherwise be waited on until the app restarts.
            const timer = setTimeout(() => {
                end()
                gone(new Error("opencode serve did not start in time"))
            }, startMs)
            child.on("error", gone)
            child.on("exit", (code) => gone(new Error(`opencode serve exited with ${code}`)))
            child.stdin.on("error", () => {})
            child.stdout.on("data", (data) => {
                output += data
                const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
                if (!url) return
                clearTimeout(timer)
                const basic = Buffer.from(`opencode:${password}`).toString("base64")
                resolve({ url, directory, authorization: `Basic ${basic}` })
                output = ""
            })
        })
    }

    return {
        start() {
            running ??= launch()
            return running
        },
        stop: () => end()
    }
}
