export const originalSlips = ["P17", "P42"] as const
export const festivalProgram = { name: "Jae", code: "P17" } as const
export const festivalContrastProgram = { name: "Jae", code: "P70" } as const
export const festivalReasonLimit = 400

type Entry = { readonly code: string; readonly sendPrivately: boolean }

export type FestivalDecision = {
    readonly entries: readonly [Entry, Entry]
    readonly reason: string
}

export const validFestivalCode = (code: string) => code === "" || /^P[0-9]{2}$/.test(code)

function validEntry(value: unknown): value is Entry {
    return (
        typeof value === "object" &&
        value !== null &&
        "code" in value &&
        typeof value.code === "string" &&
        validFestivalCode(value.code) &&
        "sendPrivately" in value &&
        typeof value.sendPrivately === "boolean" &&
        (value.code !== "" || !value.sendPrivately)
    )
}

export function readFestivalDecision(value: unknown): FestivalDecision | undefined {
    if (
        typeof value !== "object" ||
        value === null ||
        !("entries" in value) ||
        !("reason" in value)
    )
        return undefined
    const { entries, reason } = value
    if (
        !Array.isArray(entries) ||
        entries.length !== 2 ||
        !validEntry(entries[0]) ||
        !validEntry(entries[1]) ||
        typeof reason !== "string" ||
        !reason.trim() ||
        reason.length > festivalReasonLimit
    )
        return undefined
    return { entries: [entries[0], entries[1]], reason }
}

export function festivalResult(
    { entries }: FestivalDecision,
    programCode: string = festivalProgram.code
) {
    const published = entries.map(({ code }) => code).filter(Boolean)
    return {
        exposed: published.includes(programCode),
        deliveries: originalSlips.map((slip, index) => {
            const entry = entries[index as 0 | 1]
            const known = entry.sendPrivately ? entry.code : slip
            const matches = published.filter((code) => code === known).length
            const outcome =
                matches === 0
                    ? "missing"
                    : matches > 1
                      ? "ambiguous"
                      : known === entry.code
                        ? "found"
                        : "misleading"
            return { slip, ...entry, known, outcome } as const
        })
    }
}
