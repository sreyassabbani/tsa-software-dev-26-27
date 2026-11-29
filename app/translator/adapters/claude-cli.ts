/** The Claude command-line tool with its saved login, and nothing else switched on. */
import { mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import type { Adapter } from "../chain"
import { type RunCommand, runCommand } from "./process"

/** Settings of a surrounding agent session, or an API key, would change how it runs. */
export function cleanEnvironment(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
    const kept = /^CLAUDE_(CONFIG_DIR|CODE_OAUTH_TOKEN|CODE_USE_)/
    return Object.fromEntries(
        Object.entries(env).filter(
            ([name]) => kept.test(name) || !/^(CLAUDE|ANTHROPIC_API_KEY)/.test(name)
        )
    ) as NodeJS.ProcessEnv
}

export function claudeCli(options: {
    readonly command?: string
    readonly model: string
    readonly timeoutMs: number
    readonly run?: RunCommand
}): Adapter {
    const { command = "claude", model, run = runCommand } = options
    return {
        id: "claude-cli",
        timeoutMs: options.timeoutMs,
        available: () => true,
        async run({ system, prompt, schema }, signal) {
            // An empty folder, so no project instructions are read.
            const cwd = join(tmpdir(), "translator-claude")
            await mkdir(cwd, { recursive: true })
            const output = await run({
                command,
                // `--bare` is left out on purpose: it can't use the saved login.
                args: [
                    "-p",
                    ...["--model", model, "--effort", "low"],
                    ...["--tools", "", "--strict-mcp-config", "--setting-sources", ""],
                    "--no-session-persistence",
                    ...["--system-prompt", system],
                    ...["--output-format", "json", "--json-schema", JSON.stringify(schema)]
                ],
                input: prompt,
                cwd,
                env: cleanEnvironment(process.env),
                signal
            })
            const result = JSON.parse(output)
            if (result.is_error || result.structured_output === undefined) {
                throw new Error(`claude gave no answer: ${String(result.result).slice(0, 300)}`)
            }
            return result.structured_output
        }
    }
}
