/// <reference lib="webworker" />
// The hill-climbing crack takes a few hundred milliseconds on a phone. Running
// it here keeps the attack animation smooth instead of freezing the screen.
import { type JudgeRequest, judge } from "./judge"

self.onmessage = (event: MessageEvent<{ id: number; request: JudgeRequest }>) => {
    const { id, request } = event.data
    self.postMessage({ id, judgement: judge(request) })
}
