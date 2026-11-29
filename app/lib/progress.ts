import type { InventDraft, Sent } from "@/app/labs/secret-messages/invent-state"
import type { Judgement } from "@/app/labs/secret-messages/judge"
import type { Delivery, KeyEntry, NotePair } from "@/labs/secret-messages/meetup"

export const PROGRESS_KEY = "reframe:progress:v1"
export const USED_PADS_KEY = "reframe:secret-messages:used-pads"

export type MeetupScene = "ticket" | "friday" | "saturday" | "result" | "archive"

export type MeetupDraft = {
    readonly scene: MeetupScene
    readonly notes: NotePair
    readonly key: readonly KeyEntry[]
    readonly attempt?: { readonly current: Delivery; readonly previous?: Delivery }
}

export type TelegramDraft = {
    readonly stage: "inventing" | "judged" | "revealing" | "applying"
    readonly era: number
    readonly attempts: number
    /** Read back through `restoreInvent`; drafts from the old workbench hold `steps` instead. */
    readonly invent: InventDraft
    readonly last?: Sent
    readonly messageText?: string
    readonly judged?: Extract<Judgement, { kind: "judged" }>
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
    readonly completedLabs: readonly string[]
    readonly toolkit?: readonly ToolkitEntry[]
}

export type DeviceBackup = {
    readonly progressRaw: string | null
    readonly usedPadsRaw: string | null
}

function getStorage(storage?: Storage): Storage | undefined {
    if (storage) return storage
    return typeof window === "undefined" ? undefined : window.localStorage
}

function writeProgress(next: DeviceProgress, store: Storage): void {
    try {
        store.setItem(PROGRESS_KEY, JSON.stringify(next))
    } catch {
        // Ignore storage quota or private-mode errors cleanly.
    }
}

export function loadProgress(storage?: Storage): DeviceProgress {
    const store = getStorage(storage)
    if (!store) return { completedLabs: [] }
    try {
        const raw = store.getItem(PROGRESS_KEY)
        if (!raw) return { completedLabs: [] }
        const parsed = JSON.parse(raw) as Partial<DeviceProgress>
        const completedLabs = Array.isArray(parsed.completedLabs)
            ? parsed.completedLabs.filter((item): item is string => typeof item === "string")
            : []
        return {
            meetup: parsed.meetup,
            telegram: parsed.telegram,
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

export function markLabCompleted(labId: string, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    const current = loadProgress(store)
    const completedLabs = current.completedLabs.includes(labId)
        ? current.completedLabs
        : [...current.completedLabs, labId]
    const next: DeviceProgress = {
        completedLabs,
        meetup: labId === "secret-messages" ? undefined : current.meetup,
        telegram: labId === "telegram" ? undefined : current.telegram,
        toolkit: current.toolkit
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
