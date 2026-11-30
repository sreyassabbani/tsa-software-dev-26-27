import { useState } from "react"
import { Button } from "@/components/ui/button"
import { createRule, type Rule } from "@/labs/secret-messages"
import { type CipherWarEntry, runCipherWar } from "@/labs/secret-messages/class-war"
import { telegram } from "@/labs/secret-messages/telegram"

function validated(steps: unknown[]): Rule {
    const made = createRule({ steps }, { letters: telegram.letters.length })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}

const sampleSubmissions: readonly CipherWarEntry[] = [
    {
        id: "team-1",
        name: "Table 1 · Shift 3",
        rule: validated([{ kind: "move", amount: { kind: "fixed", by: 3 } }])
    },
    {
        id: "team-2",
        name: "Table 2 · Word LEMON",
        rule: validated([
            { kind: "move", amount: { kind: "keyword", keyword: "LEMON", after: "repeat" } }
        ])
    },
    {
        id: "team-3",
        name: "Table 3 · Word KEY + message",
        rule: validated([
            { kind: "move", amount: { kind: "keyword", keyword: "KEY", after: "message" } }
        ])
    }
]

export function ClassCipherWar() {
    const [entries, setEntries] = useState<readonly CipherWarEntry[]>(sampleSubmissions)
    const [team, setTeam] = useState("")
    const [keyword, setKeyword] = useState("")
    const [error, setError] = useState("")
    const ranked = runCipherWar(entries)

    function addEntry(event: React.FormEvent) {
        event.preventDefault()
        const cleanWord = keyword
            .trim()
            .toUpperCase()
            .replace(/[^A-Z]/g, "")
        const cleanTeam = team.trim() || `Table ${entries.length + 1}`
        const made = createRule(
            {
                steps: [
                    {
                        kind: "move",
                        amount: { kind: "keyword", keyword: cleanWord, after: "repeat" }
                    }
                ]
            },
            { letters: telegram.letters.length }
        )
        if (made.kind !== "valid") {
            setError(made.reason)
            return
        }
        setError("")
        setEntries((curr) => [
            ...curr,
            { id: `custom-${curr.length + 1}`, name: cleanTeam, rule: made.rule }
        ])
        setTeam("")
        setKeyword("")
    }

    return (
        <section className="mt-6 border-rule border-t pt-4" aria-labelledby="cipher-war-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="cipher-war-heading" className="editorial-sub">
                    Class cipher war
                </h2>
                <span className="font-mono text-xs text-ink-soft">
                    Sample ciphers · {ranked.length} entries
                </span>
            </div>
            <p className="mt-2 max-w-prose text-sm text-ink-soft">
                Run every group’s cipher against the same historical attackers from 873 through
                today and see which design holds longest.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
                <form className="paper-slip space-y-3 text-sm" onSubmit={addEntry}>
                    <h3 className="font-semibold">Add a group’s keyword rule</h3>
                    <label className="block">
                        <span className="text-ink-soft text-xs">Group name</span>
                        <input
                            value={team}
                            onChange={(event) => setTeam(event.target.value)}
                            placeholder={`Table ${entries.length + 1}`}
                            maxLength={40}
                            className="field mt-1 block"
                        />
                    </label>
                    <label className="block">
                        <span className="text-ink-soft text-xs">Repeating shift word</span>
                        <input
                            value={keyword}
                            onChange={(event) => setKeyword(event.target.value)}
                            placeholder="e.g. QUARTZ"
                            maxLength={24}
                            className="field mt-1 block font-mono uppercase"
                        />
                    </label>
                    {error ? <output className="block text-xs">{error}</output> : null}
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" tone="quiet" disabled={!keyword.trim()}>
                            Add to war
                        </Button>
                        <Button tone="bare" onClick={() => setEntries(sampleSubmissions)}>
                            Reset samples
                        </Button>
                    </div>
                </form>
                <ol className="space-y-2 text-sm">
                    {ranked.map((row, index) => (
                        <li
                            key={row.id}
                            className="paper-slip flex items-center justify-between gap-2"
                        >
                            <span>
                                <span className="mr-2 font-mono text-ink-soft">#{index + 1}</span>
                                {row.name}
                            </span>
                            <span className="font-mono text-xs">
                                {row.survivedEveryEra
                                    ? "Held everywhere"
                                    : `Broke in ${row.brokenIn} (${row.brokenBy})`}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    )
}
