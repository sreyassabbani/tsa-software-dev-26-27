import { createFileRoute } from "@tanstack/react-router"
import { SecretsInPublicLab } from "@/app/labs/secrets-in-public/lab"

export const Route = createFileRoute("/labs/secrets-in-public")({
    component: SecretsInPublicLab
})
