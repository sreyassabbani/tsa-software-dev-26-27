import type { Branch } from "./pathway"

/**
 * Branches for built labs, by pathway id. Kept apart from `built.ts` so curriculum
 * and home page work never edit the same file.
 */
export const branches: Readonly<Record<string, readonly Branch[]>> = {}
