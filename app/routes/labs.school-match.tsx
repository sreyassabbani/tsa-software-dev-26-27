import { createFileRoute } from "@tanstack/react-router"
import { SchoolMatchLab } from "@/app/labs/school-match/lab"

export const Route = createFileRoute("/labs/school-match")({
    component: SchoolMatchLab
})
