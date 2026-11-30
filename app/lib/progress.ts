import { readFairElectionsDraft } from "@/app/labs/fair-elections/read-draft"
import type { FairElectionsDraft } from "@/app/labs/fair-elections/saved-draft"
import { readTelegramDraft } from "@/app/labs/secret-messages/read-draft"
import type { TelegramDraft } from "@/app/labs/secret-messages/saved-draft"
import type { LabDraftStage } from "@/app/labs/shared/saved-stage"
import { readTornQrDraft } from "@/app/labs/torn-qr/read-draft"
import type { TornQrDraft } from "@/app/labs/torn-qr/saved-draft"
import {
    appendPracticeAttempt,
    type PracticeAttempt,
    readPracticeAttempts
} from "@/labs/mixed-challenges/attempts"
import { type FestivalDecision, readFestivalDecision } from "@/labs/mixed-challenges/festival"
import type { Delivery, KeyEntry, NotePair } from "@/labs/secret-messages/meetup"
import {
    type RecapDecision,
    type RecapPractice,
    readRecapPractice,
    recordRecapDecision
} from "@/labs/secret-messages/recap-practice"
import type { CodeTable } from "@/labs/shorter-messages"

export const PROGRESS_KEY = "reframe:progress:v1"
export const USED_PADS_KEY = "reframe:secret-messages:used-pads"

export type MeetupScene = "ticket" | "friday" | "saturday" | "result" | "archive"

export type MeetupDraft = {
    readonly scene: MeetupScene
    readonly notes: NotePair
    readonly key: readonly KeyEntry[]
    readonly attempt?: { readonly current: Delivery; readonly previous?: Delivery }
    /** Optional for compatibility with saves written before editor state was persisted. */
    readonly draft?: string
    readonly typing?: boolean
    readonly editing?: boolean
    readonly tell?: boolean
}

export type { LabDraftStage }
type ResumableStage = LabDraftStage

export type { FairElectionsDraft, TelegramDraft, TornQrDraft }

export type ShorterMessagesDraft = {
    readonly stage: ResumableStage
    readonly era: number
    readonly attempts: number
    readonly table: CodeTable
    readonly revealPlayed?: boolean
}

export type ToolkitEntry = {
    readonly id: string
    readonly labId: string
    readonly labTitle: string
    readonly summary: string
    readonly predecessor: string
    readonly status: string
}

export type DeviceProgress = {
    readonly meetup?: MeetupDraft
    readonly telegram?: TelegramDraft
    readonly tornQr?: TornQrDraft
    readonly shorterMessages?: ShorterMessagesDraft
    readonly fairElections?: FairElectionsDraft
    readonly recapPractice?: RecapPractice
    readonly practiceAttempts?: readonly PracticeAttempt[]
    readonly festival?: FestivalDecision
    readonly festivalPending?: FestivalDecision
    readonly festivalContrast?: FestivalDecision
    readonly completedLabs: readonly string[]
    readonly toolkit?: readonly ToolkitEntry[]
}

export type DeviceBackup = {
    readonly progressRaw: string | null
    readonly usedPadsRaw: string | null
}

function getStorage(storage?: Storage): Storage | undefined {
    if (storage) return storage
    try {
        return typeof window === "undefined" ? undefined : window.localStorage
    } catch {
        return undefined
    }
}

function writeProgress(next: DeviceProgress, store: Storage): void {
    try {
        store.setItem(PROGRESS_KEY, JSON.stringify(next))
    } catch {
        // Ignore storage quota or private-mode errors cleanly.
    }
}

function record(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

function finiteInteger(value: unknown, minimum: number): value is number {
    return Number.isSafeInteger(value) && (value as number) >= minimum
}

function validStage(value: unknown): value is ResumableStage {
    return ["opening", "inventing", "attacking", "judged", "revealing", "applying"].includes(
        String(value)
    )
}

function validLabBase(value: unknown): boolean {
    return (
        record(value) &&
        validStage(value.stage) &&
        finiteInteger(value.era, 0) &&
        finiteInteger(value.attempts, 0) &&
        (value.revealPlayed === undefined || typeof value.revealPlayed === "boolean")
    )
}

function validMeetup(value: unknown): value is MeetupDraft {
    if (
        !record(value) ||
        !["ticket", "friday", "saturday", "result", "archive"].includes(String(value.scene))
    )
        return false
    if (
        !Array.isArray(value.notes) ||
        value.notes.length !== 2 ||
        !value.notes.every((note) => typeof note === "string")
    )
        return false
    if (
        !Array.isArray(value.key) ||
        !value.key.every(
            (entry) =>
                record(entry) &&
                typeof entry.signal === "string" &&
                (entry.spot === "arcade" || entry.spot === "skatepark")
        )
    )
        return false
    if (value.attempt !== undefined) {
        if (!record(value.attempt) || !validDelivery(value.attempt.current)) return false
        if (value.attempt.previous !== undefined && !validDelivery(value.attempt.previous))
            return false
    }
    if (value.scene === "result" && value.attempt === undefined) return false
    if (value.draft !== undefined && typeof value.draft !== "string") return false
    if (value.typing !== undefined && typeof value.typing !== "boolean") return false
    if (value.editing !== undefined && typeof value.editing !== "boolean") return false
    if (value.tell !== undefined && typeof value.tell !== "boolean") return false
    return true
}

function validDelivery(value: unknown): value is Delivery {
    if (!record(value) || typeof value.arrived !== "boolean") return false
    if (
        !Array.isArray(value.decoded) ||
        value.decoded.length !== 2 ||
        !value.decoded.every(
            (spot) =>
                spot === null || spot === undefined || spot === "arcade" || spot === "skatepark"
        )
    )
        return false
    const intercepted = value.intercepted
    if (
        !record(intercepted) ||
        typeof intercepted.repeated !== "boolean" ||
        !Array.isArray(intercepted.names) ||
        !intercepted.names.every((name) => name === "arcade" || name === "skatepark")
    )
        return false
    return (
        Array.isArray(intercepted.signals) &&
        intercepted.signals.length === 2 &&
        intercepted.signals.every((signal) => typeof signal === "string")
    )
}

function validShorterMessages(value: unknown): value is ShorterMessagesDraft {
    if (!record(value)) return false
    const draft = value
    return (
        validLabBase(draft) &&
        record(draft.table) &&
        Object.entries(draft.table).every(
            ([key, code]) =>
                /^[ETAOINSR]$/.test(key) && typeof code === "string" && /^[01]{0,8}$/.test(code)
        )
    )
}

export function loadProgress(storage?: Storage): DeviceProgress {
    const store = getStorage(storage)
    if (!store) return { completedLabs: [] }
    try {
        const raw = store.getItem(PROGRESS_KEY)
        if (!raw) return { completedLabs: [] }
        const parsed: unknown = JSON.parse(raw)
        if (!record(parsed)) return { completedLabs: [] }
        const completedLabs = Array.isArray(parsed.completedLabs)
            ? parsed.completedLabs.filter((item): item is string => typeof item === "string")
            : []
        const meetup = validMeetup(parsed.meetup) ? parsed.meetup : undefined
        // JSON serializes undefined array entries as null; restore the engine's representation.
        const restoreDelivery = (delivery: Delivery): Delivery => ({
            ...delivery,
            decoded: delivery.decoded.map((spot) => spot ?? undefined)
        })
        return {
            meetup: meetup?.attempt
                ? {
                      ...meetup,
                      attempt: {
                          current: restoreDelivery(meetup.attempt.current),
                          previous: meetup.attempt.previous
                              ? restoreDelivery(meetup.attempt.previous)
                              : undefined
                      }
                  }
                : meetup,
            telegram: readTelegramDraft(parsed.telegram),
            tornQr: readTornQrDraft(parsed.tornQr),
            shorterMessages: validShorterMessages(parsed.shorterMessages)
                ? parsed.shorterMessages
                : undefined,
            fairElections: readFairElectionsDraft(parsed.fairElections),
            recapPractice: readRecapPractice(parsed.recapPractice),
            practiceAttempts: readPracticeAttempts(parsed.practiceAttempts),
            festival: readFestivalDecision(parsed.festival),
            festivalPending: readFestivalDecision(parsed.festivalPending),
            festivalContrast: readFestivalDecision(parsed.festivalContrast),
            completedLabs,
            toolkit: Array.isArray(parsed.toolkit) ? parsed.toolkit : undefined
        }
    } catch {
        return { completedLabs: [] }
    }
}

export function recordToolkitEntry(entry: ToolkitEntry, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    const current = loadProgress(store)
    const existing = current.toolkit ?? []
    const toolkit = [...existing.filter((item) => item.id !== entry.id), entry]
    writeProgress({ ...current, toolkit }, store)
}

export function saveMeetupDraft(draft: MeetupDraft, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    const current = loadProgress(store)
    writeProgress({ ...current, meetup: draft }, store)
}

export function saveTelegramDraft(draft: TelegramDraft, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    const current = loadProgress(store)
    writeProgress({ ...current, telegram: draft }, store)
}

export function saveTornQrDraft(draft: TornQrDraft, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    writeProgress({ ...loadProgress(store), tornQr: draft }, store)
}

export function saveShorterMessagesDraft(draft: ShorterMessagesDraft, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    writeProgress({ ...loadProgress(store), shorterMessages: draft }, store)
}

export function saveFairElectionsDraft(draft: FairElectionsDraft, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    writeProgress({ ...loadProgress(store), fairElections: draft }, store)
}

export function saveRecapDecision(
    edition: 0 | 1,
    decision: RecapDecision,
    fallback: RecapPractice | undefined,
    storage?: Storage
): RecapPractice | undefined {
    const store = getStorage(storage)
    if (!store) return recordRecapDecision(fallback, edition, decision)
    const current = loadProgress(store)
    const saved =
        (current.recapPractice?.length ?? 0) >= (fallback?.length ?? 0)
            ? current.recapPractice
            : fallback
    const next = recordRecapDecision(saved, edition, decision)
    if (next !== saved) writeProgress({ ...current, recapPractice: next }, store)
    return next
}

export function savePracticeAttempt(
    attempt: PracticeAttempt,
    fallback: readonly PracticeAttempt[],
    storage?: Storage
): readonly PracticeAttempt[] {
    const store = getStorage(storage)
    if (!store) return appendPracticeAttempt(fallback, attempt)
    const current = loadProgress(store)
    const saved = current.practiceAttempts ?? []
    const attempts = saved.length >= fallback.length ? saved : fallback
    const next = appendPracticeAttempt(attempts, attempt)
    if (next !== attempts) writeProgress({ ...current, practiceAttempts: next }, store)
    return next
}

/** Keep the first choice private until both editions have been decided. */
export function saveFestivalEdition(
    edition: "first" | "second",
    decision: FestivalDecision,
    storage?: Storage
): DeviceProgress | undefined {
    const checked = readFestivalDecision(decision)
    const store = getStorage(storage)
    if (!checked || !store) return undefined
    const current = loadProgress(store)
    if (current.festival) return current
    const first = current.festivalPending
    // A stale tab must not submit a first-edition answer as the second edition.
    if (edition !== (first ? "second" : "first")) return current
    const next = first
        ? {
              ...current,
              festival: first,
              festivalContrast: checked,
              festivalPending: undefined
          }
        : { ...current, festivalPending: checked }
    writeProgress(next, store)
    return next
}

export function markLabCompleted(labId: string, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    const current = loadProgress(store)
    const completedLabs = current.completedLabs.includes(labId)
        ? current.completedLabs
        : [...current.completedLabs, labId]
    const next: DeviceProgress = {
        ...current,
        completedLabs,
        meetup: labId === "secret-messages" ? undefined : current.meetup,
        telegram: labId === "telegram" ? undefined : current.telegram,
        tornQr: labId === "torn-qr" ? undefined : current.tornQr,
        shorterMessages: labId === "shorter-messages" ? undefined : current.shorterMessages,
        fairElections: labId === "fair-elections" ? undefined : current.fairElections
    }
    writeProgress(next, store)
}

export function hasDeviceProgress(storage?: Storage): boolean {
    const store = getStorage(storage)
    if (!store) return false
    const progress = loadProgress(store)
    if (
        progress.meetup ||
        progress.telegram ||
        progress.tornQr ||
        progress.shorterMessages ||
        progress.fairElections ||
        progress.recapPractice ||
        (progress.practiceAttempts?.length ?? 0) > 0 ||
        progress.festival ||
        progress.festivalPending ||
        progress.completedLabs.length > 0 ||
        (progress.toolkit?.length ?? 0) > 0
    ) {
        return true
    }
    try {
        const pads = store.getItem(USED_PADS_KEY)
        if (!pads) return false
        const parsed: unknown = JSON.parse(pads)
        return Array.isArray(parsed) && parsed.length > 0
    } catch {
        return false
    }
}

export function clearAllDeviceProgress(storage?: Storage): DeviceBackup {
    const store = getStorage(storage)
    if (!store) return { progressRaw: null, usedPadsRaw: null }
    const backup: DeviceBackup = {
        progressRaw: store.getItem(PROGRESS_KEY),
        usedPadsRaw: store.getItem(USED_PADS_KEY)
    }
    store.removeItem(PROGRESS_KEY)
    store.removeItem(USED_PADS_KEY)
    return backup
}

export function restoreDeviceProgress(backup: DeviceBackup, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    if (backup.progressRaw === null) store.removeItem(PROGRESS_KEY)
    else store.setItem(PROGRESS_KEY, backup.progressRaw)

    if (backup.usedPadsRaw === null) store.removeItem(USED_PADS_KEY)
    else store.setItem(USED_PADS_KEY, backup.usedPadsRaw)
}
