import type { DraftStep } from "@/app/labs/secret-messages/draft"
import type { Judgement } from "@/app/labs/secret-messages/judge"

export const PROGRESS_KEY = "reframe:progress:v1"
export const USED_PADS_KEY = "reframe:secret-messages:used-pads"

export type SecretMessagesDraft = {
    readonly stage: "inventing" | "judged" | "revealing" | "applying"
    readonly era: number
    readonly attempts: number
    readonly steps: readonly DraftStep[]
    readonly messageText?: string
    readonly judged?: Extract<Judgement, { kind: "judged" }>
    readonly revealPlayed?: boolean
}

export type DeviceProgress = {
    readonly secretMessages?: SecretMessagesDraft
    readonly completedLabs: readonly string[]
}

export type DeviceBackup = {
    readonly progressRaw: string | null
    readonly usedPadsRaw: string | null
}

function getStorage(storage?: Storage): Storage | undefined {
    if (storage) return storage
    return typeof window === "undefined" ? undefined : window.localStorage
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
            secretMessages: parsed.secretMessages,
            completedLabs
        }
    } catch {
        return { completedLabs: [] }
    }
}

export function saveSecretMessagesDraft(draft: SecretMessagesDraft, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    const current = loadProgress(store)
    try {
        store.setItem(
            PROGRESS_KEY,
            JSON.stringify({ ...current, secretMessages: draft } satisfies DeviceProgress)
        )
    } catch {
        // Ignore storage quota or private-mode errors cleanly.
    }
}

export function markLabCompleted(labId: string, storage?: Storage): void {
    const store = getStorage(storage)
    if (!store) return
    const current = loadProgress(store)
    const completedLabs = current.completedLabs.includes(labId)
        ? current.completedLabs
        : [...current.completedLabs, labId]
    try {
        store.setItem(PROGRESS_KEY, JSON.stringify({ completedLabs } satisfies DeviceProgress))
    } catch {
        // Ignore storage errors cleanly.
    }
}

export function hasDeviceProgress(storage?: Storage): boolean {
    const store = getStorage(storage)
    if (!store) return false
    const progress = loadProgress(store)
    if (progress.secretMessages || progress.completedLabs.length > 0) return true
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
