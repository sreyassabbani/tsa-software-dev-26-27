/** The Codex command-line tool with its saved login, ignoring the owner's own setup. */
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import type { Adapter } from "../chain"
import { type RunCommand, runCommand } from "./process"

// `--ignore-user-config` skips personal MCP servers; these switch off everything
// else that could load or act.
const off = ["hooks", "plugins", "apps", "shell_tool", "multi_agent"]

export function codexCli(options: {
    readonly command?: string
    readonly model: string
    readonly effort: string
    readonly timeoutMs: number
    readonly run?: RunCommand
}): Adapter {
    const { command = "codex", model, effort, run = runCommand } = options
    return {
        id: "codex-cli",
        timeoutMs: options.timeoutMs,
        available: () => true,
        async run({ system, prompt, schema }, signal) {
            const folder = await mkdtemp(join(tmpdir(), "translator-codex-"))
            try {
                const schemaFile = join(folder, "schema.json")
                const replyFile = join(folder, "reply.json")
                await writeFile(schemaFile, JSON.stringify(schema))
                await run({
                    command,
                    args: [
                        ...["exec", "--ephemeral", "--skip-git-repo-check", "-s", "read-only"],
                        ...["--ignore-user-config", "--ignore-rules"],
                        ...off.flatMap((feature) => ["--disable", feature]),
                        ...["-c", "project_doc_max_bytes=0"],
                        ...["-m", model, "-c", `model_reasoning_effort=${effort}`],
                        ...["--output-schema", schemaFile, "-o", replyFile],
                        // The prompt is read from standard input.
                        "-"
                    ],
                    input: `${system}\n\n${prompt}`,
                    cwd: folder,
                    env: process.env,
                    signal
                })
                return JSON.parse(await readFile(replyFile, "utf8"))
            } finally {
                await rm(folder, { recursive: true, force: true })
            }
        }
    }
}
