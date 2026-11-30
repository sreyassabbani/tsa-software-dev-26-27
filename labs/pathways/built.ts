/**
 * Every lab that already exists, described by the everyday problem it opens on
 * (the door) rather than by its topic. None has branches into other places yet,
 * so each is marked "door-only" and checkPathway holds them to the door's rules.
 */
import { borda } from "../fair-elections/history"
import { brinPage } from "../ranking-web/history"
import { galeShapley } from "../school-match/history"
import { phelippes } from "../secret-messages/history"
import { diffieHellman } from "../secrets-in-public/history"
import { huffman } from "../shorter-messages/history"
import { hamming } from "../torn-qr/history"
import type { Pathway, Source } from "./pathway"

// Each idea cites the same primary source its lab already uses, so a date or name is
// checked in one place. A person has not yet re-read the claim here, so it says so.
const source = (item: {
    readonly source: string
    readonly label?: string
    readonly by: string
}): Source => ({
    label: item.label ?? item.by,
    url: item.source,
    checked: "needs-human"
})

export const built: readonly Pathway[] = [
    {
        id: "secret-messages",
        door: {
            place: "Friends",
            problem: "Hide the party location from someone who can see the invitation."
        },
        lab: { kind: "built", route: "/labs/secret-messages" },
        idea: "secret code",
        ideaSource: source(phelippes),
        stage: "door-only"
    },
    {
        id: "telegram",
        door: {
            place: "Texting",
            problem: "Send a watched letter that only your friend can read."
        },
        lab: { kind: "built", route: "/labs/telegram" },
        idea: "substitution cipher",
        ideaSource: source(phelippes),
        stage: "door-only"
    },
    {
        id: "torn-qr",
        door: {
            place: "Scanning",
            problem: "A smudge changes a square in a QR code. Can the message still arrive?"
        },
        lab: { kind: "built", route: "/labs/torn-qr" },
        idea: "Hamming",
        ideaSource: source(hamming),
        stage: "door-only"
    },
    {
        id: "fair-elections",
        door: { place: "Elections", problem: "Voters rank the candidates. Who should win?" },
        lab: { kind: "built", route: "/labs/fair-elections" },
        idea: "Borda count",
        ideaSource: source(borda),
        stage: "door-only"
    },
    {
        id: "shorter-messages",
        door: { place: "Messaging", problem: "Send letters quickly when every signal takes time." },
        lab: { kind: "built", route: "/labs/shorter-messages" },
        idea: "Huffman coding",
        ideaSource: source(huffman),
        stage: "door-only"
    },
    {
        id: "secrets-in-public",
        door: {
            place: "Group chat",
            problem: "Agree on a secret with a friend while everyone can hear you."
        },
        lab: { kind: "built", route: "/labs/secrets-in-public" },
        idea: "Diffie Hellman key exchange",
        ideaSource: source(diffieHellman),
        stage: "door-only"
    },
    {
        id: "ranking-web",
        door: {
            place: "Web search",
            problem: "Choose which page belongs on top when some links are fake."
        },
        lab: { kind: "built", route: "/labs/ranking-web" },
        idea: "PageRank",
        ideaSource: source(brinPage),
        stage: "door-only"
    },
    {
        id: "school-match",
        door: {
            place: "School",
            problem: "Students and schools rank their choices. Who gets each seat?"
        },
        lab: { kind: "built", route: "/labs/school-match" },
        idea: "deferred acceptance",
        ideaSource: source(galeShapley),
        stage: "door-only"
    }
]
