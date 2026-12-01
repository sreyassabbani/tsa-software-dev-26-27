import { useEffect, useState } from "react"
import type { LearnerRecord } from "@/app/lib/learner-record"
import { loadProgress } from "@/app/lib/progress"

/** Progress lives on the device, so read it after the first render. */
export function useLearnerRecord(): LearnerRecord {
    const [record, setRecord] = useState<LearnerRecord>([])
    useEffect(() => setRecord(loadProgress().learnerRecord ?? []), [])
    return record
}
