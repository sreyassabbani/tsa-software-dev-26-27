import { useEffect, useState } from "react"

/**
 * Reads the saved draft once on mount, then saves every change. Nothing is
 * written until the read has happened, so loading can't replace the draft with
 * a blank one. `load`, `onResume`, and `save` must be stable references.
 */
export function useSavedDraft<TSaved, TOutput>({
    load,
    onResume,
    output,
    save
}: {
    load: () => TSaved | undefined
    onResume: (saved: TSaved) => void
    output: TOutput | undefined
    save: (output: TOutput) => void
}): void {
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const saved = load()
        if (saved !== undefined) onResume(saved)
        setReady(true)
    }, [load, onResume])

    useEffect(() => {
        if (ready && output !== undefined) save(output)
    }, [ready, output, save])
}
