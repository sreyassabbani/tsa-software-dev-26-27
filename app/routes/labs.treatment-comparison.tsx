import { createFileRoute } from "@tanstack/react-router"
import { TreatmentComparisonPage } from "@/app/labs/treatment-comparison/lab"

export const Route = createFileRoute("/labs/treatment-comparison")({
    component: TreatmentComparisonPage
})
