export type CounterValue = number | "claps" | "beats"
export type ClapInstruction =
    | { readonly kind: "stride"; readonly start: number; readonly every: number }
    | {
          readonly kind: "counter"
          readonly start: number
          readonly add?: CounterValue
          readonly threshold?: CounterValue
          readonly subtract?: CounterValue
      }
    | { readonly kind: "gaps"; readonly start: number; readonly pattern: readonly number[] }
    | {
          readonly kind: "rounded"
          readonly rounding: "floor" | "round" | "ceil"
          readonly offset: number
      }
    | { readonly kind: "pair"; readonly maxRounds?: number }
declare const validated: unique symbol
export type ClapRule = ClapInstruction & { readonly [validated]: true }
