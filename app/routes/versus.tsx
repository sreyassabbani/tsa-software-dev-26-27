import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import {
    type DraftStep,
    inLayout,
    newStep,
    type StepKind,
    toCipherStep
} from "@/app/labs/secret-messages/draft"
import { StepEditor } from "@/app/labs/secret-messages/step-editor"
import { BlockTray } from "@/components/stage/block-tray"
import { Kicker, Screen } from "@/components/stage/screen"
import { Tally } from "@/components/stage/tally"
import { Button } from "@/components/ui/button"
import { blocks, telegram } from "@/labs/secret-messages"
import {
    createDuelChallenge,
    type DuelChallenge,
    decodeShareCode,
    encodeShareCode,
    evaluateGuess,
    type GuessStep
} from "@/labs/versus/duel"

export const Route = createFileRoute("/versus")({ component: Versus })

type Phase = "build" | "handoff" | "attack" | "result"

function Versus() {
    const [phase, setPhase] = useState<Phase>("build")
    const [makerName, setMakerName] = useState("Judge 1")
    const [steps, setSteps] = useState<readonly DraftStep[]>([])
    const [challenge, setChallenge] = useState<DuelChallenge>()
    const [shareCode, setShareCode] = useState("")
    const [importOpen, setImportOpen] = useState(false)
    const [importText, setImportText] = useState("")
    const [error, setError] = useState<string>()

    const [guessKind, setGuessKind] = useState<GuessStep["kind"]>("shift")
    const [shiftGuess, setShiftGuess] = useState(3)
    const [keywordGuess, setKeywordGuess] = useState("")
    const [verdict, setVerdict] = useState<"cracked-by-hand" | "adversary" | "held">()

    const toggleBlock = (id: string) => {
        const kind = id as StepKind
        if (steps.some((s) => s.kind === kind)) {
            setSteps(steps.filter((s) => s.kind !== kind))
            return
        }
        setSteps([...steps, newStep(kind, telegram.letters.length)])
    }

    const lockCipher = () => {
        const cipherSteps = steps.map(toCipherStep)
        const res = createDuelChallenge(makerName, cipherSteps)
        if (res.kind === "invalid") {
            setError(res.reason)
            return
        }
        setError(undefined)
        setChallenge(res.challenge)
        setShareCode(encodeShareCode(makerName, cipherSteps))
        setPhase("handoff")
    }

    const loadCode = () => {
        const res = decodeShareCode(importText)
        if (res.kind === "invalid") {
            setError(res.reason)
            return
        }
        setError(undefined)
        setChallenge(res.challenge)
        setPhase("attack")
    }

    const liveGuess = useMemo(() => {
        if (!challenge) return undefined
        const guess: GuessStep =
            guessKind === "shift"
                ? { kind: "shift", by: shiftGuess }
                : { kind: guessKind, keyword: keywordGuess }
        return evaluateGuess(challenge, guess)
    }, [challenge, guessKind, shiftGuess, keywordGuess])

    const startNextRound = () => {
        setMakerName((prev) => (prev === "Judge 1" ? "Judge 2" : "Judge 1"))
        setSteps([])
        setChallenge(undefined)
        setShareCode("")
        setKeywordGuess("")
        setShiftGuess(3)
        setVerdict(undefined)
        setError(undefined)
        setPhase("build")
    }

    const topNav = (
        <div className="flex items-center justify-between text-sm">
            <Link to="/" className="text-ink-soft underline underline-offset-4">
                ← Home
            </Link>
            <span className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                Judge vs. Judge
            </span>
        </div>
    )

    if (phase === "handoff" && challenge) {
        return (
            <Screen
                top={topNav}
                dock={
                    <Button width="full" onClick={() => setPhase("attack")}>
                        I’m the attacker — show ciphertext
                    </Button>
                }
            >
                <div className="mt-10 text-center">
                    <Kicker>Cipher locked</Kicker>
                    <h1 className="mt-2 font-semibold text-[28px] leading-tight">
                        Pass the phone to the challenger
                    </h1>
                    <p className="mt-3 text-ink-soft text-[16px]">
                        {challenge.makerName}’s cipher steps are hidden. Hand this phone over — or
                        copy the offline code below to paste on an iPad or second phone.
                    </p>
                    <details className="mt-6 rounded-tile border border-rule p-3 text-left">
                        <summary className="cursor-pointer font-mono text-xs text-ink-soft">
                            Two-device offline challenge code
                        </summary>
                        <p className="mt-2 break-all font-mono text-xs">{shareCode}</p>
                    </details>
                </div>
            </Screen>
        )
    }

    if (phase === "attack" && challenge) {
        return (
            <Screen
                top={topNav}
                dock={
                    <div className="flex flex-col gap-2">
                        {liveGuess?.exact ? (
                            <Button
                                width="full"
                                onClick={() => {
                                    setVerdict("cracked-by-hand")
                                    setPhase("result")
                                }}
                            >
                                Claim manual crack
                            </Button>
                        ) : null}
                        <Button
                            tone={liveGuess?.exact ? "bare" : "primary"}
                            width="full"
                            onClick={() => {
                                setVerdict(challenge.eraBroken ? "adversary" : "held")
                                setPhase("result")
                            }}
                        >
                            Unleash the era-locked adversary
                        </Button>
                    </div>
                }
            >
                <Kicker>Intercepted from {challenge.makerName}</Kicker>
                <p className="mt-2 break-words font-mono text-sm uppercase leading-relaxed">
                    {inLayout(telegram.text, challenge.ciphertext).slice(0, 120)}…
                </p>

                <div className="mt-4">
                    <Tally
                        entries={challenge.topCounts}
                        highlight={challenge.topCounts[0]?.label}
                        caption={`Index of coincidence: ${challenge.ic} (English ≈ 0.067, random ≈ 0.038)`}
                    />
                </div>

                <section className="mt-5 rounded-tile border border-rule p-3">
                    <Kicker>Try cracking it by hand</Kicker>
                    <div className="mt-2 flex gap-2">
                        {(
                            [
                                ["shift", "Shift"],
                                ["repeating-key", "Keyword"],
                                ["autokey", "Autokey"]
                            ] as const
                        ).map(([kind, label]) => (
                            <button
                                key={kind}
                                type="button"
                                onClick={() => setGuessKind(kind)}
                                className={`min-h-11 rounded-tile border px-3 text-xs ${
                                    guessKind === kind
                                        ? "border-accent bg-accent-soft text-accent"
                                        : "border-rule text-ink-soft"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {guessKind === "shift" ? (
                        <div className="mt-3 flex items-center gap-3 font-mono">
                            <Button
                                tone="quiet"
                                aria-label="Decrease shift guess"
                                onClick={() => setShiftGuess((s) => (s + 25) % 26)}
                            >
                                −
                            </Button>
                            <span>Shift {shiftGuess}</span>
                            <Button
                                tone="quiet"
                                aria-label="Increase shift guess"
                                onClick={() => setShiftGuess((s) => (s + 1) % 26)}
                            >
                                +
                            </Button>
                        </div>
                    ) : (
                        <input
                            aria-label="Keyword guess"
                            value={keywordGuess}
                            onChange={(e) =>
                                setKeywordGuess(
                                    e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase()
                                )
                            }
                            placeholder="KEYWORD"
                            className="mt-3 min-h-11 w-full rounded-tile border border-rule bg-paper px-3 font-mono text-base tracking-widest outline-none focus:border-accent"
                        />
                    )}

                    {liveGuess ? (
                        <div className="mt-3">
                            <p
                                className={`font-mono text-xs ${
                                    liveGuess.exact ? "text-pass" : "text-ink-soft"
                                }`}
                            >
                                {liveGuess.exact
                                    ? "✓ Exact plaintext recovered"
                                    : `${liveGuess.matchPercent}% letter match`}
                            </p>
                            <p className="mt-1 break-words font-mono text-xs uppercase leading-relaxed text-ink-soft">
                                {inLayout(telegram.text, liveGuess.plaintext).slice(0, 96)}…
                            </p>
                        </div>
                    ) : null}
                </section>
            </Screen>
        )
    }

    if (phase === "result" && challenge) {
        return (
            <Screen
                top={topNav}
                dock={
                    <Button width="full" onClick={startNextRound}>
                        Swap roles — next round
                    </Button>
                }
            >
                <Kicker>Round result</Kicker>
                <h1 className="mt-2 font-semibold text-[28px] leading-tight">
                    {verdict === "cracked-by-hand"
                        ? `Challenger cracked ${challenge.makerName} by hand`
                        : verdict === "adversary"
                          ? `Adversary broke ${challenge.makerName} in ${challenge.eraBroken}`
                          : `${challenge.makerName} beat every era`}
                </h1>
                <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-tile border border-rule p-4 text-sm">
                    <dt className="text-ink-soft">Method</dt>
                    <dd className="font-mono">{challenge.familyName}</dd>
                    <dt className="text-ink-soft">Adversary</dt>
                    <dd className="font-mono">
                        {challenge.brokenBy ?? "Held against 1586, 1863, and 1925"}
                    </dd>
                    <dt className="text-ink-soft">Cipher IC</dt>
                    <dd className="font-mono">{challenge.ic}</dd>
                </dl>
            </Screen>
        )
    }

    return (
        <Screen
            top={topNav}
            dock={
                <>
                    <BlockTray
                        blocks={blocks}
                        chosen={steps.map((s) => s.kind)}
                        onToggle={toggleBlock}
                    />
                    {error ? <p className="mt-2 text-fail text-sm">{error}</p> : null}
                    <Button
                        width="full"
                        className="mt-3"
                        disabled={steps.length === 0}
                        onClick={lockCipher}
                    >
                        Lock cipher & pass phone
                    </Button>
                </>
            }
        >
            <div className="mt-2 flex items-center justify-between gap-2">
                <Kicker>Build a cipher to beat your opponent</Kicker>
                <button
                    type="button"
                    onClick={() => setImportOpen((v) => !v)}
                    className="min-h-11 text-ink-soft text-xs underline underline-offset-4 hover:text-ink"
                >
                    {importOpen ? "Build instead" : "Paste challenge code"}
                </button>
            </div>

            {importOpen ? (
                <div className="mt-3 rounded-tile border border-rule p-3">
                    <textarea
                        rows={3}
                        aria-label="Challenge code"
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder="Paste code from another device…"
                        className="w-full rounded-tile border border-rule bg-paper p-2 font-mono text-xs outline-none focus:border-accent"
                    />
                    <Button width="full" className="mt-2" onClick={loadCode}>
                        Load opponent’s cipher
                    </Button>
                </div>
            ) : (
                <>
                    <label className="mt-3 block text-sm">
                        <span className="text-ink-soft">Your name</span>
                        <input
                            value={makerName}
                            onChange={(e) => setMakerName(e.target.value)}
                            maxLength={24}
                            className="mt-1 min-h-11 w-full rounded-tile border border-rule bg-paper px-3 font-medium outline-none focus:border-accent"
                        />
                    </label>
                    {steps.length === 0 ? (
                        <p className="mt-4 rounded-tile border border-rule border-dashed px-4 py-5 text-center text-ink-soft text-sm">
                            Pick blocks below to encrypt the 1917 telegram, then pass the phone.
                        </p>
                    ) : (
                        <ol className="mt-4 flex flex-col gap-3">
                            {steps.map((step, index) => (
                                <li key={step.kind} className="rounded-tile border border-rule p-3">
                                    <p className="mb-2 font-medium text-sm">
                                        {blocks.find((b) => b.id === step.kind)?.name}
                                    </p>
                                    <StepEditor
                                        step={step}
                                        onChange={(next) =>
                                            setSteps(steps.map((s, i) => (i === index ? next : s)))
                                        }
                                    />
                                </li>
                            ))}
                        </ol>
                    )}
                </>
            )}
        </Screen>
    )
}
