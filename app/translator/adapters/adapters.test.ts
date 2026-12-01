import { expect, test } from "bun:test"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { anthropicApi } from "./anthropic-api"
import { claudeCli, cleanEnvironment } from "./claude-cli"
import { codexCli } from "./codex-cli"
import { adaptersFrom } from "./index"
import { opencode, parseAnswer } from "./opencode"
import { opencodeHost } from "./opencode-server"
import { type RunCommand, runCommand } from "./process"

const request = { system: "system", prompt: "--help; rm -rf /", schema: { type: "object" } }
const signal = new AbortController().signal

test("defaults to OpenCode and honors explicit adapter order and timeouts", () => {
    const adapters = adaptersFrom({})
    expect(adapters.map(({ id }) => id)).toEqual(["opencode"])
    expect(adapters.map(({ timeoutMs }) => timeoutMs)).toEqual([8000])
    expect(adapters[0]?.available()).toBe(true)
    expect(adaptersFrom({ TRANSLATOR_ADAPTERS: "" })).toEqual([])
    const chosen = adaptersFrom({
        TRANSLATOR_ADAPTERS: "codex-cli,claude-cli",
        TRANSLATOR_TIMEOUT_MS: "3000",
        TRANSLATOR_CODEX_TIMEOUT_MS: "5000"
    })
    expect(chosen.map(({ id, timeoutMs }) => [id, timeoutMs])).toEqual([
        ["codex-cli", 5000],
        ["claude-cli", 3000]
    ])
})

test("runs Claude with everything off and the sentence on standard input", async () => {
    let seen: Parameters<RunCommand>[0] | undefined
    const run: RunCommand = async (options) => {
        seen = options
        return JSON.stringify({ is_error: false, structured_output: { kind: "unsupported" } })
    }
    const adapter = claudeCli({ model: "haiku", timeoutMs: 1, run })
    expect(await adapter.run(request, signal)).toEqual({ kind: "unsupported" })
    expect(seen?.input).toBe(request.prompt)
    expect(seen?.args).not.toContain(request.prompt)
    expect(seen?.args).not.toContain("--bare")
    for (const flag of ["--strict-mcp-config", "--no-session-persistence", "--json-schema"]) {
        expect(seen?.args).toContain(flag)
    }
    expect(seen?.args[(seen?.args.indexOf("--tools") ?? 0) + 1]).toBe("")
})

test("treats a Claude error or unreadable output as failure", async () => {
    for (const output of [
        JSON.stringify({ is_error: true, result: "Not logged in" }),
        JSON.stringify({ is_error: false, result: "usage limit reached" }),
        "not json"
    ]) {
        const adapter = claudeCli({ model: "haiku", timeoutMs: 1, run: async () => output })
        expect(adapter.run(request, signal)).rejects.toThrow()
    }
})

test("keeps the API key and session settings away from the Claude tool", () => {
    expect(
        cleanEnvironment({
            PATH: "/bin",
            ANTHROPIC_API_KEY: "key",
            CLAUDECODE: "1",
            CLAUDE_EFFORT: "max",
            CLAUDE_CONFIG_DIR: "/c"
        })
    ).toEqual({ PATH: "/bin", CLAUDE_CONFIG_DIR: "/c" } as never)
})

test("sends the API a schema and reads its JSON", async () => {
    let sent: { output_config?: { format?: unknown } } = {}
    const adapter = anthropicApi({
        apiKey: "key",
        model: "claude-haiku-5-5",
        timeoutMs: 1,
        fetch: async (_, init) => {
            sent = JSON.parse(init.body as string)
            return Response.json({
                stop_reason: "end_turn",
                content: [{ type: "text", text: '{"kind":"unsupported"}' }]
            })
        }
    })
    expect(await adapter.run(request, signal)).toEqual({ kind: "unsupported" })
    expect(sent.output_config?.format).toEqual({ type: "json_schema", schema: request.schema })
    const failing = anthropicApi({
        apiKey: "key",
        model: "m",
        timeoutMs: 1,
        fetch: async () => new Response("rate limited", { status: 429 })
    })
    expect(failing.run(request, signal)).rejects.toThrow("429")
})

test("runs Codex without the owner's setup and reads its reply file", async () => {
    let args: readonly string[] = []
    const run: RunCommand = async (options) => {
        args = options.args
        const file = args[args.indexOf("-o") + 1] as string
        await writeFile(file, '{"kind":"unsupported"}')
        return ""
    }
    const adapter = codexCli({ model: "m", effort: "low", timeoutMs: 1, run })
    expect(await adapter.run(request, signal)).toEqual({ kind: "unsupported" })
    for (const flag of ["--ephemeral", "--ignore-user-config", "hooks", "read-only"]) {
        expect(args).toContain(flag)
    }
    expect(args).toContain("model_reasoning_effort=low")
})

// POSIX only by design: the judging host is a MacBook, and these spawn shell scripts and kill process groups.
const posixTest = test.skipIf(process.platform === "win32")

posixTest("never lets a shell read arguments, and kills what runs too long", async () => {
    const base = { cwd: process.cwd(), env: process.env, input: "" }
    const echoed = await runCommand({ ...base, command: "echo", args: ["$(whoami); x"], signal })
    expect(echoed.trim()).toBe("$(whoami); x")
    expect(runCommand({ ...base, command: "false", args: [], signal })).rejects.toThrow()
    const controller = new AbortController()
    const slow = runCommand({ ...base, command: "sleep", args: ["30"], signal: controller.signal })
    controller.abort()
    expect(slow).rejects.toThrow()
})

function fakeOpencode(answer: string, status = 200) {
    const calls: { method: string; path: string; body?: Record<string, unknown> }[] = []
    let stopped = 0
    const adapter = opencode({
        model: "openai/some-model",
        variant: "none",
        timeoutMs: 1,
        host: {
            start: async () => ({
                url: "http://local",
                authorization: "Basic x",
                directory: "/empty"
            }),
            stop: () => stopped++
        },
        fetch: async (url, init) => {
            const path = url.replace("http://local", "")
            const body = init.body ? JSON.parse(init.body as string) : undefined
            calls.push({ method: init.method ?? "GET", path, body })
            if (status !== 200) return new Response("usage limit", { status })
            if (path === "/api/session") return Response.json({ data: { id: "s1" } })
            if (!path.endsWith("/message")) return new Response(null, { status: 204 })
            const reply = { type: "assistant", content: [{ type: "text", text: answer }] }
            return Response.json({ data: [{ type: "idle" }, reply, { type: "user" }] })
        }
    })
    return { adapter, calls, stopped: () => stopped }
}

test("asks OpenCode in a session with every tool denied, then deletes it", async () => {
    const { adapter, calls } = fakeOpencode('```json\n{"kind":"unsupported"}\n```')
    expect(await adapter.run(request, signal)).toEqual({ kind: "unsupported" })
    expect(calls[0]?.body).toEqual({
        model: { providerID: "openai", id: "some-model", variant: "none" },
        location: { directory: "/empty" },
        permissions: [{ action: "*", resource: "*", effect: "deny" }]
    })
    expect(calls[1]?.body?.text).toContain(JSON.stringify(request.schema))
    expect(calls.at(-1)).toMatchObject({ method: "DELETE", path: "/api/session/s1" })
})

test("treats an OpenCode refusal or prose as failure", async () => {
    expect(fakeOpencode("Sure! Here it is").adapter.run(request, signal)).rejects.toThrow()
    expect(fakeOpencode("{}", 429).adapter.run(request, signal)).rejects.toThrow("429")
    expect(parseAnswer(' {"a":1} ')).toEqual({ a: 1 })
})

posixTest("reads the server's address, and gives up on a start that fails or hangs", async () => {
    const folder = await mkdtemp(join(tmpdir(), "translator-test-"))
    const script = async (name: string, body: string) => {
        const path = join(folder, name)
        await writeFile(path, `#!/bin/sh\n${body}\n`, { mode: 0o755 })
        return path
    }
    const oldConfig = process.env.OPENCODE_CONFIG
    process.env.OPENCODE_CONFIG = "/ambient/config"
    try {
        const ready = await script(
            "ready",
            `printf '%s\\n' "$XDG_CONFIG_HOME" "$OPENCODE_CONFIG" > "${folder}/env"; echo '{"url":"http://127.0.0.1:1234"}'; cat`
        )
        const host = opencodeHost(ready)
        const server = await host.start()
        expect(server.url).toBe("http://127.0.0.1:1234")
        expect(server.authorization).toStartWith("Basic ")
        expect(await readFile(join(folder, "env"), "utf8")).toBe(`${server.directory}\n\n`)
        expect(await host.start()).toBe(server)
        host.stop()

        const failed = opencodeHost(await script("failed", "exit 1"))
        await expect(failed.start()).rejects.toThrow("exited")
        const hung = opencodeHost(await script("hung", "exec sleep 30"), 50)
        await expect(hung.start()).rejects.toThrow("did not start")
    } finally {
        if (oldConfig === undefined) delete process.env.OPENCODE_CONFIG
        else process.env.OPENCODE_CONFIG = oldConfig
        await rm(folder, { recursive: true, force: true })
    }
})
