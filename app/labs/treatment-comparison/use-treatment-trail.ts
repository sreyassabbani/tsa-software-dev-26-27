import { useEffect, useState } from "react"
import { labProgress } from "@/app/lib/lab-progress"
import { localDay } from "@/app/lib/learner-record"
import { markLabCompleted, recordLabEvents } from "@/app/lib/progress"
import { translate } from "@/app/translator/client"
import { askHint } from "@/app/translator/hint-client"
import { checks, runCheck, type TreatmentRule } from "@/labs/treatment-comparison"
import {
    activeCard,
    appendCard,
    firstTrail,
    parseTrail,
    serializeTrail,
    storageKey,
    type TreatmentCard,
    type TreatmentTrail
} from "./trail"

export function useTreatmentTrail() {
    const [trail, setTrail] = useState<TreatmentTrail>(firstTrail)
    const [ready, setReady] = useState(false)
    const [busy, setBusy] = useState(false)
    const [hint, setHint] = useState("")
    const [runId, setRunId] = useState("")
    useEffect(() => {
        try {
            setTrail(parseTrail(localStorage.getItem(storageKey)) ?? firstTrail)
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
                localStorage.setItem(storageKey, serializeTrail(trail))
            } catch {
                /* Storage may be unavailable. */
            }
    }, [trail, ready])
    const append = (card: TreatmentCard) => setTrail((old) => appendCard(old, card))
    const event = () =>
        labProgress({
            labId: "treatment-comparison",
            runId,
            step: trail.length,
            day: localDay(new Date())
        })
    const accept = (sentence: string, rule: TreatmentRule) => {
        const previous = trail.findLast((card) => card.kind === "read-back")
        if (!previous) recordLabEvents([event().wroteMethod(rule)])
        else if (JSON.stringify(previous.rule) !== JSON.stringify(rule))
            recordLabEvents([event().changedMethod(previous.rule, rule)])
        append({ kind: "read-back", sentence, rule })
    }
    const read = async (sentence: string) => {
        setBusy(true)
        const result = await translate("treatment-comparison", sentence)
        setBusy(false)
        if (result.kind === "readings" && result.readings.length === 1 && result.readings[0])
            accept(sentence, result.readings[0])
        else if (result.kind === "readings" && result.readings.length > 1)
            append({ kind: "ambiguity", sentence, rules: result.readings })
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
            const help = await askHint(
                "treatment-comparison",
                sentence,
                new AbortController().signal
            )
            setHint(help.kind === "hint" ? help.hint : "")
        }
    }
    const test = (rule: TreatmentRule, check: number) => {
        const result = runCheck(rule, checks[check % checks.length] ?? checks[0])
        if (result.kind === "checked")
            recordLabEvents([
                result.passed
                    ? event().methodHeld(rule, check)
                    : event().snagBroke(result.check.label, rule, check)
            ])
        append({ kind: "snag", rule, check })
    }
    const reveal = (rule: TreatmentRule) => {
        recordLabEvents([event().metInventor({ name: "R. A. Fisher", year: 1925 })])
        append({ kind: "reveal", rule })
    }
    const finish = (rule: TreatmentRule) => {
        const sentences = trail.filter((c) => c.kind === "read-back").map((c) => c.sentence)
        recordLabEvents([
            event().finished(
                {
                    firstSentence: sentences[0] ?? "",
                    finalSentence: sentences.at(-1) ?? "",
                    inventor: { name: "R. A. Fisher", year: 1925 }
                },
                rule
            )
        ])
        markLabCompleted("treatment-comparison")
        append({ kind: "pages", rule })
    }
    return {
        trail,
        ready,
        busy,
        hint,
        append,
        accept,
        read,
        test,
        reveal,
        finish,
        current: activeCard(trail)
    }
}
