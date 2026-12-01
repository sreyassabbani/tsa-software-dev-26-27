/** The models in the order they are tried, set up from the server's environment. */
import type { Adapter } from "../chain"
import { anthropicApi } from "./anthropic-api"
import { claudeCli } from "./claude-cli"
import { codexCli } from "./codex-cli"
import { opencode } from "./opencode"

export function adaptersFrom(env: NodeJS.ProcessEnv): readonly Adapter[] {
    const timeout = (name: string) => {
        const set = Number(env[name] || env.TRANSLATOR_TIMEOUT_MS)
        return set > 0 ? set : 8000
    }
    const all = [
        anthropicApi({
            apiKey: env.ANTHROPIC_API_KEY,
            model: env.TRANSLATOR_API_MODEL || "claude-haiku-5-5",
            timeoutMs: timeout("TRANSLATOR_API_TIMEOUT_MS")
        }),
        opencode({
            model: env.TRANSLATOR_OPENCODE_MODEL || "openai/gpt-6.1-terra-fast",
            variant: env.TRANSLATOR_OPENCODE_VARIANT || "low",
            timeoutMs: timeout("TRANSLATOR_OPENCODE_TIMEOUT_MS")
        }),
        claudeCli({
            model: env.TRANSLATOR_CLAUDE_MODEL || "haiku",
            timeoutMs: timeout("TRANSLATOR_CLAUDE_TIMEOUT_MS")
        }),
        codexCli({
            model: env.TRANSLATOR_CODEX_MODEL || "gpt-6-luna",
            effort: env.TRANSLATOR_CODEX_EFFORT || "none",
            timeoutMs: timeout("TRANSLATOR_CODEX_TIMEOUT_MS")
        })
    ]
    // TRANSLATOR_ADAPTERS picks and orders them. The default falls back to the
    // Codex and Claude CLIs so a machine without OpenCode can still read sentences.
    const wanted = (env.TRANSLATOR_ADAPTERS ?? "opencode,codex-cli,claude-cli")
        .split(",")
        .map((id) => id.trim())
    return wanted.flatMap((id) => all.filter((adapter) => adapter.id === id))
}
