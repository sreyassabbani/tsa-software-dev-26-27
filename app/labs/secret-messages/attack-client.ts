import { type Judgement, type JudgeRequest, judge } from "./judge"

type Pending = { readonly request: JudgeRequest; readonly resolve: (judgement: Judgement) => void }

let worker: Worker | undefined
let nextId = 0
const pending = new Map<number, Pending>()

function getWorker(): Worker | undefined {
    if (typeof Worker === "undefined") {
        return undefined
    }
    if (!worker) {
        worker = new Worker(new URL("./attack.worker.ts", import.meta.url), { type: "module" })
        worker.onmessage = (event: MessageEvent<{ id: number; judgement: Judgement }>) => {
            pending.get(event.data.id)?.resolve(event.data.judgement)
            pending.delete(event.data.id)
        }
        // A worker that fails to load must not hang the attack: judge here instead.
        worker.onerror = () => {
            worker?.terminate()
            worker = undefined
            for (const [id, { request, resolve }] of pending) {
                pending.delete(id)
                resolve(judge(request))
            }
        }
    }
    return worker
}

/** Judges off the main thread when it can. The result is identical either way. */
export function judgeOffThread(request: JudgeRequest): Promise<Judgement> {
    const target = getWorker()
    if (!target) {
        return Promise.resolve(judge(request))
    }
    const id = nextId++
    return new Promise((resolve) => {
        pending.set(id, { request, resolve })
        target.postMessage({ id, request })
    })
}
