import { type RefObject, useCallback, useEffect, useRef, useState } from "react"

/**
 * Manages an in-flight translator request with abort-on-unmount, abort-on-retry,
 * and stale-response cancellation so an old answer never overwrites newer state.
 */
export function useTranslationRequest() {
    const request = useRef<AbortController>(undefined)
    const [reading, setReading] = useState(false)

    const cancel = useCallback(() => {
        request.current?.abort()
        request.current = undefined
        setReading(false)
    }, [])

    useEffect(() => cancel, [cancel])

    const run = useCallback(
        async <T>(ask: (signal: AbortSignal) => Promise<T>): Promise<T | undefined> => {
            cancel()
            const controller = new AbortController()
            request.current = controller
            setReading(true)
            const result = await ask(controller.signal)
            if (request.current !== controller) return undefined
            setReading(false)
            return result
        },
        [cancel]
    )

    return { reading, cancel, run } as const
}

/**
 * Focuses and scrolls `[data-reading]` into view only when `revealRef.current`
 * is armed by a fresh learner request, never on draft reload.
 */
export function useReadingFocus(
    container: RefObject<HTMLElement | null>,
    revealRef: RefObject<boolean>,
    active: boolean,
    dep: unknown
) {
    useEffect(() => {
        if (!revealRef.current || !active || !dep) return
        revealRef.current = false
        const heading = container.current?.querySelector<HTMLElement>("[data-reading]")
        heading?.focus({ preventScroll: true })
        heading?.scrollIntoView({ block: "start" })
    }, [container, revealRef, active, dep])
}
