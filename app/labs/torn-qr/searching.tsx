import { useEffect } from "react"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { TrailHeading } from "@/components/stage/trail"
import type { QrRule } from "@/labs/torn-qr"
import type { Smudge } from "@/labs/torn-qr/smudge"
import { snag } from "./script"
import { searchSmudges } from "./search"
import type { SearchResult } from "./trail"

export function Searching({
    rule,
    tried,
    onFound
}: {
    rule: QrRule
    tried: readonly Smudge[]
    onFound?: (result: SearchResult) => void
}) {
    useEffect(() => {
        if (!onFound) return
        let worker: Worker | undefined
        const searchOnMainThread = () => {
            worker?.terminate()
            onFound(searchSmudges(rule, tried))
        }
        try {
            worker = new Worker(new URL("./attack.worker.ts", import.meta.url), { type: "module" })
            worker.onmessage = (event: MessageEvent<SearchResult>) => {
                worker?.terminate()
                onFound(event.data)
            }
            worker.onerror = searchOnMainThread
            worker.postMessage([rule, tried] satisfies Parameters<typeof searchSmudges>)
        } catch {
            searchOnMainThread()
        }
        return () => worker?.terminate()
    }, [rule, tried, onFound])

    return (
        <div className="flex items-center gap-2">
            <Snag mood="thinking" size={48} />
            <SnagBubble as={TrailHeading} className="text-base">
                {snag.searching}
            </SnagBubble>
        </div>
    )
}
