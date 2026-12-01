import { useEffect, useState } from "react"
import { labProgress } from "@/app/lib/lab-progress"
import { localDay } from "@/app/lib/learner-record"
import { markLabCompleted, recordLabEvents } from "@/app/lib/progress"
import { translate } from "@/app/translator/client"
import { askHint } from "@/app/translator/hint-client"
import { type ClapRule, describeClapRule } from "@/labs/clap-patterns"
import {
    activeCard,
    appendCard,
    type ClapCard,
    type ClapTrail,
    firstCard,
    loadTrail,
    saveTrail,
    snagChecks,
    storageKey
} from "./trail"

export function useClapTrail() {
    const [trail, setTrail] = useState<ClapTrail>([firstCard])
    const [ready, setReady] = useState(false)
    const [busy, setBusy] = useState(false)
    const [hint, setHint] = useState("")
    const [runId, setRunId] = useState("")
    useEffect(() => {
        try {
            const saved = localStorage.getItem(storageKey)
            if (saved) setTrail(loadTrail(saved) ?? [firstCard])
            const id = localStorage.getItem(`${storageKey}:run`) ?? crypto.randomUUID()
            localStorage.setItem(`${storageKey}:run`, id)
            setRunId(id)
        } catch {
            setRunId(crypto.randomUUID())
        }
        setReady(true)
    }, [])
    useEffect(() => {
        if (ready)
            try {
                localStorage.setItem(storageKey, saveTrail(trail))
            } catch {
                /* Keep the current visit. */
            }
    }, [ready, trail])
    const revise = (card: ClapCard) =>
        setTrail((old) => (old.length === 1 ? [card] : [old[0], ...old.slice(1, -1), card]))
    const progress = () =>
        labProgress({
            labId: "clap-patterns",
            runId,
            step: trail.length,
            day: localDay(new Date())
        })
    const append = (card: ClapCard) => {
        if (card.kind === "snag") {
            const failure = snagChecks(card).find((result) => !result.passed)
            recordLabEvents([
                failure
                    ? progress().snagBroke(`${failure.check.beats} beats`, card.rule)
                    : progress().methodHeld(card.rule)
            ])
        }
        setTrail((old) => appendCard(old, card))
    }
    const accept = (sentence: string, rule: ClapRule) => {
        const previous = trail.findLast((card) => card.kind === "reading")
        recordLabEvents([previous ? progress().changedMethod(rule) : progress().wroteMethod(rule)])
        append({ kind: "reading", sentence, rule })
    }
    const read = async (sentence: string) => {
        setBusy(true)
        const result = await translate("clap-patterns", sentence)
        setBusy(false)
        if (result.kind === "readings" && result.readings.length === 1 && result.readings[0])
            accept(sentence, result.readings[0])
        else if (result.kind === "readings" && result.readings.length > 1)
            append({ kind: "ambiguity", sentence, readings: result.readings })
        else {
            const reason =
                result.kind === "unavailable"
                    ? result.reason === "offline"
                        ? "offline"
                        : result.reason === "no-model"
                          ? "no-model"
                          : "unsupported"
                    : result.kind === "named-method"
                      ? "named-method"
                      : "unsupported"
            append({ kind: "could-not-read", sentence, reason })
            const help = await askHint("clap-patterns", sentence, new AbortController().signal)
            setHint(help.kind === "hint" ? help.hint : "")
        }
    }
    const reveal = (rule: ClapRule) => {
        recordLabEvents([progress().metInventor({ name: "E. Bjorklund", year: 2003 })])
        append({ kind: "reveal", rule })
    }
    const finish = (rule: ClapRule) => {
        const first = trail.find((card) => card.kind === "reading")
        const sentence =
            first?.kind === "reading"
                ? first.sentence || describeClapRule(first.rule)
                : describeClapRule(rule)
        recordLabEvents([
            progress().finished({
                firstSentence: sentence,
                finalSentence: describeClapRule(rule),
                inventor: { name: "E. Bjorklund", year: 2003 }
            })
        ])
        markLabCompleted("clap-patterns")
        append({ kind: "life", rule })
    }
    return {
        trail,
        ready,
        busy,
        hint,
        append,
        revise,
        read,
        accept,
        reveal,
        finish,
        current: activeCard(trail),
        progress
    }
}
