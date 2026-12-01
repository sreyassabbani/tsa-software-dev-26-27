/** A reusable instruction for placing claps, with positions counted from zero. */
export type ClapInstruction =
    | { readonly kind: "stride"; readonly start: number; readonly every: number }
    | { readonly kind: "counter"; readonly start: number }

declare const validated: unique symbol
export type ClapRule = ClapInstruction & { readonly [validated]: true }
