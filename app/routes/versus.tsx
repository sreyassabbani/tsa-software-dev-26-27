import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { GuessBoard } from "@/app/labs/secret-messages/guess-board"
import { Invent } from "@/app/labs/secret-messages/invent"
import {
    blankDraft,
    chosenRule,
    type InventDraft,
    sendBlocker
} from "@/app/labs/secret-messages/invent-state"
import { formatScrambled } from "@/app/labs/secret-messages/rule-view"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Tally } from "@/components/stage/tally"
import { Button } from "@/components/ui/button"
import { createMessage, telegram, telegramSource } from "@/labs/secret-messages"
import {
    createDuelChallenge,
    type DuelChallenge,
    decodeShareCode,
    encodeShareCode,
    evaluateGuess,
    type Guesses
} from "@/labs/versus/duel"

export const Route = createFileRoute("/versus")({ component: Versus })

type Phase = "build" | "handoff" | "attack" | "result"

/** Judges always scramble the same real message, so their rules can be compared. */
const parsed = createMessage(telegram.text)

function Versus() {
    const [phase, setPhase] = useState<Phase>("build")
    const [makerName, setMakerName] = useState("Judge 1")
    const [draft, setDraft] = useState<InventDraft>(blankDraft)
    const [challenge, setChallenge] = useState<DuelChallenge>()
    const [shareCode, setShareCode] = useState("")
    const [importOpen, setImportOpen] = useState(false)
    const [importText, setImportText] = useState("")
    const [error, setError] = useState<string>()

    const [guesses, setGuesses] = useState<Guesses>({})
    const [verdict, setVerdict] = useState<"cracked-by-hand" | "adversary" | "held">()
    const blocker = sendBlocker(draft, parsed)

    const lock = () => {
        const rule = chosenRule(draft)
        if (!rule) return
        const res = createDuelChallenge(makerName, rule)
        if (res.kind === "invalid") {
            setError(res.reason)
            return
        }
        setError(undefined)
        setChallenge(res.challenge)
        setShareCode(encodeShareCode(makerName, rule))
        setPhase("handoff")
    }

    const loadCode = () => {
        const res = decodeShareCode(importText)
        if (res.kind === "invalid") {
            setError(res.reason)
            return
        }
        setError(undefined)
        setVerdict(undefined)
        setGuesses({})
        setShareCode("")
        setChallenge(res.challenge)
        setPhase("attack")
    }

    const liveGuess = useMemo(
        () => challenge && evaluateGuess(challenge, guesses),
        [challenge, guesses]
    )

    const startNextRound = () => {
        setMakerName((prev) => (prev === "Judge 1" ? "Judge 2" : "Judge 1"))
        setDraft(blankDraft)
        setChallenge(undefined)
        setShareCode("")
        setGuesses({})
        setVerdict(undefined)
        setError(undefined)
        setPhase("build")
    }

    const topNav = <LabTopBar title="Judge vs. Judge" />

    if (phase === "handoff" && challenge) {
        return (
            <Screen
                top={topNav}
                dock={
                    <Button width="full" onClick={() => setPhase("attack")}>
                        Show the scrambled message
                    </Button>
                }
            >
                <div className="paper-slip mt-8">
                    <Kicker>Locked in</Kicker>
                    <h1 className="editorial-sub mt-2">Hand the phone to your opponent</h1>
                    <p className="mt-2.5 text-ink-soft leading-relaxed">
                        {challenge.makerName}’s steps are hidden now. Pass this phone over, or copy
                        the code below to play on a second device.
                    </p>
                    <details className="mt-4 border-rule border-t pt-3">
                        <summary className="cursor-pointer font-mono text-ink-soft text-[length:var(--text-label)]">
                            Code for another device
                        </summary>
                        <p className="mt-2 break-all font-mono text-[length:var(--text-label)]">
                            {shareCode}
                        </p>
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
                                I cracked it by hand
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
                            Let the computer try
                        </Button>
                    </div>
                }
            >
                <section className="paper-tape mt-2">
                    <Kicker>{challenge.makerName}’s scrambled message</Kicker>
                    <p className="mt-2 break-words text-sm uppercase leading-relaxed">
                        {formatScrambled(telegram.text, challenge.ciphertext).slice(0, 120)}…
                    </p>
                </section>

                <div className="mt-5">
                    <Tally
                        entries={challenge.counts.slice(0, 8)}
                        highlight={challenge.counts[0]?.label}
                        caption="Most common symbols in the scrambled message. In English, E, T and A come first."
                    />
                </div>

                <section className="mt-6 border-rule border-t pt-4">
                    <Kicker>Crack it by hand</Kicker>
                    <p className="mt-1 mb-3 text-ink-soft text-sm">
                        Under each symbol, type the letter you think it stands for.
                    </p>
                    <GuessBoard counts={challenge.counts} guesses={guesses} onChange={setGuesses} />
                    {liveGuess ? (
                        <div className="mt-4">
                            <p
                                className={`font-mono text-[length:var(--text-label)] ${
                                    liveGuess.exact ? "text-pass" : "text-ink-soft"
                                }`}
                            >
                                {liveGuess.exact
                                    ? "✓ You read it"
                                    : `${liveGuess.matchPercent}% of letters right`}
                            </p>
                            <p className="mt-1 break-words font-mono text-ink-soft text-[length:var(--text-label)] uppercase leading-relaxed">
                                {formatScrambled(telegram.text, liveGuess.plaintext).slice(0, 96)}…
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
                        Swap roles
                    </Button>
                }
            >
                <Kicker>Round result</Kicker>
                <h1 className="editorial-title mt-2">
                    {verdict === "cracked-by-hand"
                        ? `Cracked ${challenge.makerName} by hand.`
                        : verdict === "adversary"
                          ? `Broken in ${challenge.eraBroken}.`
                          : `Nobody read ${challenge.makerName}’s message.`}
                </h1>
                <dl className="paper-slip mt-5 text-sm">
                    <div className="ledger-row">
                        <dt className="text-ink-soft">Method</dt>
                        <dd className="font-mono">{challenge.familyName}</dd>
                    </div>
                    <div className="ledger-row">
                        <dt className="text-ink-soft">Computer attack</dt>
                        <dd className="text-right font-mono">
                            {challenge.brokenBy ?? "Nothing it knows could read it"}
                        </dd>
                    </div>
                </dl>
            </Screen>
        )
    }

    return (
        <Screen
            width="wide"
            top={topNav}
            dock={
                importOpen ? undefined : (
                    <div className="workbench-actions">
                        <output className="text-sm">
                            {error ? <span className="text-fail">✗ {error}</span> : null}
                            {blocker ? <span className="text-ink-soft">{blocker}</span> : null}
                        </output>
                        <Button width="full" disabled={blocker !== undefined} onClick={lock}>
                            Lock it and pass the phone
                        </Button>
                    </div>
                )
            }
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <Kicker>Two players, one phone</Kicker>
                <button
                    type="button"
                    onClick={() => {
                        setError(undefined)
                        setImportOpen((v) => !v)
                    }}
                    className="min-h-[var(--control-min-height)] text-ink-soft text-[length:var(--text-label)] underline underline-offset-4 hover:text-ink"
                >
                    {importOpen ? "Make your own instead" : "Paste a code"}
                </button>
            </div>

            {importOpen ? (
                <div className="paper-slip mt-3">
                    <textarea
                        rows={3}
                        aria-label="Challenge code"
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder="Paste code from another device…"
                        className="field font-mono"
                    />
                    {error ? <p className="mt-2 text-fail text-sm">✗ {error}</p> : null}
                    <Button width="full" className="mt-3" onClick={loadCode}>
                        Load your opponent’s message
                    </Button>
                </div>
            ) : (
                <>
                    <h1 className="editorial-title">How will you scramble it?</h1>
                    <p className="mt-3 text-ink-soft leading-snug">
                        Your friend has to read this message. Your opponent will try to.
                    </p>
                    <Invent
                        draft={draft}
                        parsed={parsed}
                        onChange={(next) => {
                            setError(undefined)
                            setDraft(next)
                        }}
                        lead={
                            <>
                                <label className="block text-sm">
                                    <span className="text-ink-soft">Your name</span>
                                    <input
                                        value={makerName}
                                        onChange={(e) => setMakerName(e.target.value)}
                                        maxLength={24}
                                        className="field mt-1"
                                    />
                                </label>
                                <section aria-labelledby="message">
                                    <h2 id="message" className="section-label">
                                        Your message
                                    </h2>
                                    <div className="paper-tape mt-2">
                                        <p className="line-clamp-3 leading-relaxed">
                                            {telegram.text}
                                        </p>
                                    </div>
                                    <p className="mt-1 text-ink-soft text-[length:var(--text-label)]">
                                        The start of the{" "}
                                        <a
                                            href={telegramSource.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="underline underline-offset-2"
                                        >
                                            Zimmermann telegram
                                        </a>
                                        , a secret German cable from 1917.
                                    </p>
                                </section>
                            </>
                        }
                    />
                </>
            )}
        </Screen>
    )
}
