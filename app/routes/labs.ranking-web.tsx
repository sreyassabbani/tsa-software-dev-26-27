import { createFileRoute } from "@tanstack/react-router"
import { RankingWebLab } from "@/app/labs/ranking-web/lab"

export const Route = createFileRoute("/labs/ranking-web")({
    component: RankingWebLab
})
