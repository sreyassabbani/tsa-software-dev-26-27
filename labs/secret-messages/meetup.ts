// A shared pocket dictionary. Each signal has one destination, while several
// signals may point to the same place.
export const spots = ["skatepark", "arcade"] as const
export type Spot = (typeof spots)[number]
export type NotePair = readonly [string, string]
export type KeyEntry = { signal: string; spot: Spot }
export const readSignal = (signal: string) => signal.normalize("NFC").trim().replace(/\s+/gu, " ")

export function intercept(notes: NotePair) {
    const signals: NotePair = [readSignal(notes[0]), readSignal(notes[1])]
    const names = spots.filter((spot) => signals.some((s) => s.toLowerCase().includes(spot)))
    return { signals, repeated: !!signals[0] && signals[0] === signals[1], names }
}

export function deliver(key: readonly KeyEntry[], notes: NotePair, destination: Spot) {
    const decoded = notes.map((note) => {
        const signal = readSignal(note)
        const matches = key.filter((entry) => readSignal(entry.signal) === signal)
        const first = matches[0]
        return signal && first && matches.every((entry) => entry.spot === first.spot)
            ? first.spot
            : undefined
    })
    return {
        intercepted: intercept(notes),
        decoded,
        arrived: decoded.every((spot) => spot === destination)
    }
}

export type Delivery = ReturnType<typeof deliver>
