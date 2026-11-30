import { modelV } from "./history"

export { arsenal, type FlipEvidence } from "./arsenal"
export { cruxFor, open, type QrFamilyId, revealFor, revealSources } from "./beats"
export {
    ALL_WORDS,
    type Bit,
    type CodeEntry,
    decodeWord,
    flipBits,
    formatBits,
    hammingDistance,
    minimumDistance,
    parseBits,
    type Word4
} from "./code"
export { describeQrRule } from "./describe"
export { type QrDetailKey, qrDetailKeys, qrDetailQuestions } from "./details"
export { buildCodebook, encodeWord, type SentBit, traceWord } from "./encode"
export { families } from "./families"
export { friendCheck, friendEvidence, type QrFriendCheck } from "./friend"
export { cardTrick, hamming, modelV, qrCode, reedSolomon } from "./history"
export { type Example, exampleMessages, inferQrFromExamples, type QrInference } from "./infer"
export { createInvention, measure, type QrInvention, type QrInventionResult } from "./invention"
export { behaviorOf, mergeQrReadings, type QrReading } from "./readings"
export { type CheckWhen, type QrRule, type QrStart, type QrStep, qrLimits } from "./rule"
export { createQrRule, type QrRuleResult } from "./rule-create"
export { qrRuleJsonSchema } from "./rule-schema"

export const firstEra = modelV.year
