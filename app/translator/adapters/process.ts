/** Runs a command-line model. Arguments go as an array, so no shell ever reads them. */
import { spawn } from "node:child_process"

const maxOutput = 1_000_000

export type RunCommand = (options: {
    readonly command: string
    readonly args: readonly string[]
    readonly input: string
    readonly cwd: string
    readonly env: NodeJS.ProcessEnv
    readonly signal: AbortSignal
}) => Promise<string>

/** Resolves to what the command printed. Rejects if it fails, floods or is stopped. */
export const runCommand: RunCommand = ({ command, args, input, cwd, env, signal }) =>
    new Promise((resolve, reject) => {
        if (signal.aborted) return reject(new Error(`${command} was stopped`))
        // Its own process group, so stopping it also stops anything it started.
        const child = spawn(command, [...args], { cwd, env, detached: true })
        const kill = () => {
            try {
                if (child.pid) process.kill(-child.pid, "SIGKILL")
            } catch {
                // Already gone.
            }
        }
        signal.addEventListener("abort", kill, { once: true })
        let output = ""
        let errors = ""
        child.stdout.on("data", (data) => {
            output += data
            if (output.length > maxOutput) kill()
        })
        child.stderr.on("data", (data) => {
            errors = (errors + data).slice(-2000)
        })
        child.on("error", reject)
        child.stdin.on("error", () => {})
        child.on("close", (code) => {
            signal.removeEventListener("abort", kill)
            if (code === 0) return resolve(output)
            // Where the reason is printed differs between commands.
            const detail = `${output.slice(-1000)}\n${errors.slice(-1000)}`.trim()
            reject(new Error(`${command} exited with ${code ?? "a signal"}: ${detail}`))
        })
        child.stdin.end(input)
    })
