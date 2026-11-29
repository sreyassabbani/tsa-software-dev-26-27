/** At most `limit` requests from one client in any minute. */
export function createRateLimit(limit: number, now: () => number, windowMs = 60_000) {
    const seen = new Map<string, number[]>()
    return (client: string): boolean => {
        const time = now()
        for (const [other, times] of seen) {
            if ((times.at(-1) ?? 0) <= time - windowMs) seen.delete(other)
        }
        const recent = (seen.get(client) ?? []).filter((then) => then > time - windowMs)
        const allowed = recent.length < limit
        if (allowed) recent.push(time)
        seen.set(client, recent)
        return allowed
    }
}
