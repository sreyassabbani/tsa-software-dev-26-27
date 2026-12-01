import { useEffect } from "react"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { TrailHeading } from "@/components/stage/trail"
import type { QrRule } from "@/labs/torn-qr"
import { snag } from "./script"
import { searchSmudges } from "./search"
import type { SearchResult } from "./trail"

export function Searching({
    rule,
    onFound
}: {
    rule: QrRule
    onFound?: (result: SearchResult) => void
}) {
    useEffect(() => {
        if (!onFound) return
        let worker: Worker | undefined
        const searchOnMainThread = () => {
            worker?.terminate()
            onFound(searchSmudges(rule))
        }
        try {
            worker = new Worker(new URL("./attack.worker.ts", import.meta.url), { type: "module" })
            worker.onmessage = (event: MessageEvent<SearchResult>) => {
                worker?.terminate()
                onFound(event.data)
            }
            worker.onerror = searchOnMainThread
            worker.postMessage(rule)
        } catch {
            searchOnMainThread()
        }
        return () => worker?.terminate()
    }, [rule, onFound])

    return (
        <div className="flex items-center gap-2">
            <Snag mood="thinking" size={48} />
            <SnagBubble as={TrailHeading}>{snag.searching}</SnagBubble>
        </div>
    )
}
