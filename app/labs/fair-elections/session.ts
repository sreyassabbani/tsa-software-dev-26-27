import type { ParadoxEvidence, VotingRule } from "@/labs/fair-elections"
import type { ReadingPhase } from "./reading-state"

export type SessionPhase =
    | ReadingPhase
    | { kind: "objection"; rule: VotingRule; objection: ParadoxEvidence }
    | { kind: "judged"; rule: VotingRule; objection: ParadoxEvidence }
    | { kind: "checks"; rule: VotingRule }
    | { kind: "reveal"; rule: VotingRule }
    | { kind: "baseball"; rule: VotingRule }
