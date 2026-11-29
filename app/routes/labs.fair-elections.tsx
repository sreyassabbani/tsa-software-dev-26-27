import { createFileRoute } from "@tanstack/react-router"
import { FairElectionsLab } from "@/app/labs/fair-elections/lab"

export const Route = createFileRoute("/labs/fair-elections")({ component: FairElectionsLab })
