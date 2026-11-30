/** Deterministic integer modular arithmetic with BigInt so large moduli never overflow. */
export function modPow(base: number, exp: number, mod: number): number {
    let result = 1n
    let b = BigInt(base) % BigInt(mod)
    let e = BigInt(exp)
    const m = BigInt(mod)
    while (e > 0n) {
        if (e % 2n === 1n) result = (result * b) % m
        b = (b * b) % m
        e /= 2n
    }
    return Number(result)
}

export function modInverse(a: number, mod: number): number | undefined {
    let t = 0
    let newT = 1
    let r = mod
    let newR = ((a % mod) + mod) % mod
    while (newR !== 0) {
        const q = Math.floor(r / newR)
        ;[t, newT] = [newT, t - q * newT]
        ;[r, newR] = [newR, r - q * newR]
    }
    if (r > 1) return undefined
    return t < 0 ? t + mod : t
}

/** Tries every exponent 1..mod-1 when the clock is small enough to search by hand. */
export function findSmallExponent(base: number, target: number, mod: number): number | undefined {
    for (let exp = 1; exp < mod; exp++) {
        if (modPow(base, exp, mod) === target) return exp
    }
    return undefined
}
