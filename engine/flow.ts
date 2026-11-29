/**
 * The order every lab follows, as an explicit state machine.
 *
 * opening → inventing → attacking → judged
 * judged → inventing (repair) | attacking (the adversary reaches a later era) | revealing
 * revealing → applying (find it in your life) → finished
 *
 * A transition that makes no sense, such as revealing before anything was
 * attacked, comes back as an error with a reason instead of being ignored.
 */

/** What an attack concluded. Any richer outcome type works if it carries this. */
export type Verdict = { readonly kind: "broken" | "survived" }

export type FlowState<Outcome extends Verdict, Found> =
    | { readonly stage: "opening"; readonly era: number }
    | { readonly stage: "inventing"; readonly era: number; readonly attempts: number }
    | { readonly stage: "attacking"; readonly era: number; readonly attempts: number }
    | {
          readonly stage: "judged"
          readonly era: number
          readonly attempts: number
          readonly outcome: Outcome
          /** What the invention was recognized as. */
          readonly found: Found
      }
    | {
          readonly stage: "revealing"
          readonly era: number
          readonly attempts: number
          readonly outcome: Outcome
          readonly found: Found
      }
    | { readonly stage: "applying"; readonly attempts: number }
    | { readonly stage: "finished"; readonly attempts: number }

export type FlowEvent<Outcome extends Verdict, Found> =
    | { readonly type: "begin" }
    | { readonly type: "submit" }
    | { readonly type: "judge"; readonly outcome: Outcome; readonly found: Found }
    | { readonly type: "repair" }
    | { readonly type: "advanceEra"; readonly era: number }
    | { readonly type: "reveal" }
    | { readonly type: "apply" }
    | { readonly type: "finish" }

export type Transition<S> =
    | { readonly ok: true; readonly state: S }
    | { readonly ok: false; readonly reason: string }

export function startFlow<Outcome extends Verdict, Found>(era: number): FlowState<Outcome, Found> {
    if (!Number.isFinite(era)) {
        throw new RangeError(`a lab must start in a real year, got ${era}`)
    }
    return { stage: "opening", era }
}

export function transition<Outcome extends Verdict, Found>(
    state: FlowState<Outcome, Found>,
    event: FlowEvent<Outcome, Found>
): Transition<FlowState<Outcome, Found>> {
    const ok = (next: FlowState<Outcome, Found>) => ({ ok: true as const, state: next })
    const refuse = (reason: string) => ({ ok: false as const, reason })

    switch (state.stage) {
        case "opening":
            if (event.type === "begin") {
                return ok({ stage: "inventing", era: state.era, attempts: 0 })
            }
            break
        case "inventing":
            if (event.type === "submit") {
                return ok({ stage: "attacking", era: state.era, attempts: state.attempts + 1 })
            }
            break
        case "attacking":
            if (event.type === "judge") {
                return ok({
                    stage: "judged",
                    era: state.era,
                    attempts: state.attempts,
                    outcome: event.outcome,
                    found: event.found
                })
            }
            break
        case "judged":
            if (event.type === "repair") {
                return ok({ stage: "inventing", era: state.era, attempts: state.attempts })
            }
            if (event.type === "advanceEra") {
                if (!Number.isFinite(event.era)) {
                    return refuse(`The next era must be a real year, got ${event.era}.`)
                }
                if (state.outcome.kind !== "survived") {
                    return refuse("Only an invention that survived can face a later era.")
                }
                if (!(event.era > state.era)) {
                    return refuse(`The next era must come after ${state.era}.`)
                }
                return ok({ stage: "attacking", era: event.era, attempts: state.attempts })
            }
            if (event.type === "reveal") {
                return ok({
                    stage: "revealing",
                    era: state.era,
                    attempts: state.attempts,
                    outcome: state.outcome,
                    found: state.found
                })
            }
            break
        case "revealing":
            if (event.type === "apply") {
                return ok({ stage: "applying", attempts: state.attempts })
            }
            break
        case "applying":
            if (event.type === "finish") {
                return ok({ stage: "finished", attempts: state.attempts })
            }
            break
        case "finished":
            break
    }
    return refuse(`Can't ${event.type} while ${state.stage}.`)
}
