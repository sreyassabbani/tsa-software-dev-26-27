import { createFileRoute } from "@tanstack/react-router"
import { FairElectionsLab } from "@/app/labs/fair-elections/lab"
import { readRequest } from "@/app/translator/request"
import "@/app/labs/fair-elections/dinner-table.css"
import "@/app/labs/fair-elections/dinner-theme.css"

export const Route = createFileRoute("/labs/fair-elections")({
    validateSearch: (search: Record<string, unknown>) => {
        const request = readRequest({ lab: "fair-elections", text: search.words })
        return {
            words: request.kind === "valid" ? request.text : undefined,
            by: search.by === "hand" ? ("hand" as const) : undefined
        }
    },
    component: Dinner
})

function Dinner() {
    const { words, by } = Route.useSearch()
    return (
        <FairElectionsLab key={JSON.stringify([words, by])} words={words} byHand={by === "hand"} />
    )
}
