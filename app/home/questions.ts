import { Hourglass, Lock, type LucideIcon } from "lucide-react"
import type { ComponentType } from "react"
import { CookingArt } from "@/components/art/cooking"
import { GroupDecisionsArt } from "@/components/art/group-decisions"
import { MedicineArt } from "@/components/art/medicine"
import { QrCodesArt } from "@/components/art/qr-codes"
import { RhythmArt } from "@/components/art/rhythm"
import { SearchArt } from "@/components/art/search"
import { SecretsArt } from "@/components/art/secrets"
import {
    BlisterPack,
    ClappingHands,
    DinnerTable,
    FoldedNote,
    Oven,
    PageSearch,
    SmudgedCode
} from "@/components/icons/questions"

export type IllustratedQuestion = {
    art: ComponentType
    icon: LucideIcon
    title: string
    situation: string
    trackId: string
}

export const liveQuestions = [
    {
        art: GroupDecisionsArt,
        icon: DinnerTable,
        ask: "How should a group decide?",
        title: "Where should we eat?",
        situation: "Seven friends ranked three dinner spots and need to pick one.",
        trackId: "group-decisions",
        link: { to: "/labs/fair-elections", search: { words: undefined, by: undefined } }
    },
    {
        art: SecretsArt,
        icon: FoldedNote,
        ask: "How do you keep a message secret?",
        title: "Can you hide a note?",
        situation: "Pass a note to Maya without Dad reading it.",
        trackId: "secrets",
        link: { to: "/labs/telegram" }
    },
    {
        art: QrCodesArt,
        icon: SmudgedCode,
        ask: "Why does this QR code scan?",
        title: "Why does it still scan?",
        situation: "A smudge covers part of the QR code, but it still scans.",
        trackId: "qr-codes",
        link: { to: "/labs/torn-qr" }
    },
    {
        icon: ClappingHands,
        art: RhythmArt,
        ask: "How do you spread claps evenly over a beat?",
        title: "Where do claps go?",
        situation: "Fit three claps into eight beats so they sound as even as possible.",
        trackId: "rhythm",
        link: { to: "/labs/clap-patterns" }
    },
    {
        icon: BlisterPack,
        art: MedicineArt,
        ask: "Did the new treatment actually work?",
        title: "Did it help?",
        situation:
            "Some people felt better after taking a new treatment, and you want to know why.",
        trackId: "medicine",
        link: { to: "/labs/treatment-comparison" }
    }
] as const

export const upcomingQuestions = [
    {
        icon: Oven,
        art: CookingArt,
        ask: "How do you get six dishes ready with one oven?",
        title: "Six dishes, one oven?",
        situation: "Dinner is at six, and some dishes must wait for oven space.",
        trackId: "cooking"
    },
    {
        icon: PageSearch,
        art: SearchArt,
        ask: "Which page should a search engine show first?",
        title: "Which page first?",
        situation: "Lots of pages match your search, and some link to each other.",
        trackId: "search"
    }
] as const

export const upcomingPrompts = [
    ...upcomingQuestions,
    { icon: Hourglass, ask: "When should you stop looking and say yes?" },
    { icon: Lock, ask: "How do strangers agree on a secret out loud?" }
]
