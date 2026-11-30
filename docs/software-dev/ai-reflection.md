# Resources and AI Reflection (Draft)

Prepared from [Invent in your own words](../invent-in-your-words.md), [the translator server](../../app/translator/server.ts), and [the eval runner](../../scripts/eval-translator.ts) for the TSA Software Development Resources and AI Reflection submission (max 4 pages when exported to PDF; verify the final prompt rules before export).

## 1. Where AI runs

REFRAME puts a strict boundary between the learner's English and the core engine:

- **Engine stays deterministic (`engine/`, `labs/`).** Grammar validation, rule execution, friend undo checks, adversary attacks, historical recognition, and counterfactual search never call a model and never read the network or system clock.
- **The translator handles typed rules ([`POST /api/translate`](../../app/routes/api.translate.ts)).** When a typed sentence has no saved reading and a model is enabled, the model proposes JSON in the lab's rule grammar. The server checks the reply before sending it to the app.
- **What the model never does:**
  - It never writes text that reaches the learner's screen (all rule descriptions, ambiguity questions, failures, and historical comparisons come from engine constructors and pure lab code).
  - The model proposes readings or indicates that it needs a detail. The lab owns grading, hints, and historical reveals.
  - Lab validation checks each reply before it can run. For example, Telegram checks that a proposed key is supported by the learner's sentence.

## 2. Translator evaluation

The team recorded these results on its MacBook on November 29, 2026. The runner sent one uncached request at a time with an 8-second timeout. Latencies cover answered calls. [Recorded eval and model configuration](../invent-in-your-words.md#the-translator-service)

| Adapter / run | Lab | Correct | p50 | p95 |
| --- | --- | ---: | ---: | ---: |
| OpenCode server, first run | Telegram (66) | 64/66 | 1.65 s | 3.0 s |
| OpenCode server, second run | Telegram (66) | 66/66 | 1.68 s | 3.2 s |
| OpenCode server, merged tree | Telegram (66) | 65/66 | 1.67 s | 3.29 s |
| OpenCode server | Torn QR (43) | 41/43 | 1.65 s | 2.6 s |
| OpenCode server | Fair Elections (41) | 41/41 | 1.69 s | 4.1 s |
| Claude CLI, Haiku 5.5 | Telegram (66) | 65/66 | 3.0 s | 5.2 s |
| Codex CLI, gpt-6-luna | Telegram (66) | 59/66; 3 timed out | 4.4 s | 5.5 s |

In the first Telegram run, OpenCode added a backwards reading to sentences that left the direction open. In Torn QR, it offered multiple readings for “send all four five times over” and for a row-and-column rule. Claude added a random key after an instruction embedded in a learner sentence. The prompt and fixtures were developed together, so these results measure performance on authored regression cases. The isolated OpenCode adapter received one live smoke check after these measurements. General learner accuracy and student usability remain unmeasured.

## 3. Privacy, safety, and cost controls

- **Subprocess & tool isolation:** CLI adapters spawn via argument arrays (never shell strings) with tools, MCP servers, user configs, and saved session history disabled; input length is capped at 400 characters and request bodies at 4,096 bytes.
- **Request limits.** `POST /api/translate` requires `application/json` and defaults to 30 requests per minute per direct peer address. Proxy mode requires a trusted proxy that replaces the forwarded address and blocks direct access to the app.
- **Provider access.** `bun run serve` and `bun run phone` default to disabled model adapters. Live model access is configured on the host, where provider credentials are stored.

## 4. Offline fallback (no AI required)

The headless Chromium check in `scripts/check-offline.mjs` exercises the core labs with the server stopped and records external requests.

1. **Rehearsed judging sentences** in [`app/translator/demo-cache.json`](../../app/translator/demo-cache.json) are bundled in the app and work offline. The server can also return a checked reading from its persistent cache when the app can reach it.
2. **By-hand path.** If the app has no bundled reading and the translator is unavailable, it keeps the typed sentence and offers a by-hand editor. Telegram and Torn QR infer rules from examples. Fair Elections opens the counting-rule composer.
3. **AI use in development.** Coding agents assisted with tests and modules under the rules in [AGENTS.md](../../AGENTS.md). Team presenters are responsible for explaining the `engine/` and `labs/` code during judging.
