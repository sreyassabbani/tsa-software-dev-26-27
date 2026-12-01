import { useCallback, useEffect, useState } from "react"
import { useTranslationRequest } from "@/app/labs/shared/use-translation-request"
import { type FairElectionsDraft, markLabCompleted } from "@/app/lib/progress"
import { translate } from "@/app/translator/client"
import { readDinnerSentence } from "@/app/translator/fair-elections-local"
import { askHint } from "@/app/translator/hint-client"
import { emptyDraft, type VotingRule } from "@/labs/fair-elections"
import { checkFromObjection, runChecks } from "@/labs/fair-elections/checks"
import { draftFromRule } from "./invent"
import { draftFromDetail, phaseFor } from "./reading-state"
import { resumeTrail, startTrail } from "./resume-trail"
import { tryDinnerGroups } from "./saved-votes"
import {
    type Authored,
    acceptedRules,
    activeCard,
    appendCard,
    type DinnerCard,
    type DinnerTrail,
    previousVotes,
    reviseCard,
    seenChecks
} from "./trail"
import { useDinnerDraft } from "./use-dinner-draft"

export function useDinnerTrail(words?: string, byHand?: boolean) {
    const [savedTrail, setTrail] = useState<DinnerTrail>()
    const resume = useCallback(
        (saved: FairElectionsDraft | null) => {
            setTrail(resumeTrail(saved, words, byHand))
        },
        [words, byHand]
    )
    useDinnerDraft(savedTrail, words, resume)
    const { run, cancel } = useTranslationRequest()
    const trail = savedTrail ?? startTrail(words, byHand)
    const current = savedTrail ? activeCard(savedTrail) : undefined

    useEffect(() => {
        if (current?.kind !== "reading") return
        const { writing, detail } = current
        void run(
            async (signal) =>
                readDinnerSentence(writing.text) ??
                translate("fair-elections", writing.text, signal)
        ).then((result) => {
            if (!result) return
            const phase = phaseFor(result)
            if (phase.kind === "editing" || phase.kind === "hand" || phase.kind === "translating")
                return
            const card: DinnerCard =
                phase.kind === "could-not-read"
                    ? {
                          ...phase,
                          writing,
                          sentence: writing.text,
                          draft: draftFromDetail(detail)
                      }
                    : { ...phase, writing }
            setTrail((previous) =>
                previous && activeCard(previous) === current ? reviseCard(previous, card) : previous
            )
        })
        return cancel
    }, [cancel, current, run])

    const pendingHint =
        current?.kind === "could-not-read" && current.help?.kind === "pending"
            ? current.sentence
            : undefined
    useEffect(() => {
        if (pendingHint === undefined) return
        const controller = new AbortController()
        void askHint("fair-elections", pendingHint, controller.signal).then((help) => {
            if (controller.signal.aborted) return
            setTrail((previous) => {
                if (!previous) return previous
                const card = activeCard(previous)
                return card.kind === "could-not-read" &&
                    card.sentence === pendingHint &&
                    card.help?.kind === "pending"
                    ? reviseCard(previous, { ...card, help })
                    : previous
            })
        })
        return () => controller.abort()
    }, [pendingHint])

    const append = (card: DinnerCard) => {
        setTrail((previous) =>
            previous && activeCard(previous) === current ? appendCard(previous, card) : previous
        )
    }
    const revise = (card: DinnerCard) => {
        setTrail((previous) =>
            previous && activeCard(previous) === current ? reviseCard(previous, card) : previous
        )
    }

    const votes = previousVotes(trail)
    const { first, latest, revised } = acceptedRules(trail)
    const test = (rule: VotingRule) => {
        const seen = seenChecks(trail)
        const { objection, held } = tryDinnerGroups(rule, seen)
        if (!objection) return append({ kind: "no-new-group", result: held ? "held" : "seen" })
        const opening = !seen.length
            ? "first"
            : runChecks(rule, seen).every(({ passed }) => passed)
              ? "fixed"
              : "another"
        append({
            kind: "objection",
            vote: { check: checkFromObjection(objection), baseline: rule },
            opening
        })
    }
    const confirm = ({ rule }: Authored) => {
        if (votes.length) append({ kind: "earlier-groups", rule, votes })
        else test(rule)
    }
    const reveal = () => {
        if (latest) append({ kind: "history", writing: latest.writing, rule: latest.rule })
    }
    const baseball = ({ writing, rule }: Authored) =>
        append({ kind: "baseball", writing, rule, first: first ?? rule, revised })
    const change = (authored = latest) => {
        const writing = authored
            ? { ...authored.writing, draft: draftFromRule(authored.rule) }
            : { way: "words" as const, text: "", draft: emptyDraft }
        append({ kind: "change", writing })
    }
    return {
        trail,
        ready: !!savedTrail,
        append,
        revise,
        test,
        confirm,
        reveal,
        baseball,
        change,
        complete: () => markLabCompleted("fair-elections")
    }
}
