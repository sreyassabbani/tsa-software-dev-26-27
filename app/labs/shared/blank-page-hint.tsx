import { useEffect, useState } from "react"

const STUCK_AFTER_MS = 30_000

/** One step from a blank page after a pause, never toward any particular answer. */
export function BlankPageHint({
    blank,
    text,
    className = "text-ink-soft text-sm"
}: {
    blank: boolean
    text: string
    className?: string
}) {
    const [due, setDue] = useState(false)
    useEffect(() => {
        if (!blank) {
            setDue(false)
            return
        }
        const timer = setTimeout(() => setDue(true), STUCK_AFTER_MS)
        return () => clearTimeout(timer)
    }, [blank])
    return blank && due ? <output className={className}>{text}</output> : null
}
