import { createFileRoute } from "@tanstack/react-router"
import { SecretMessagesLab } from "@/app/labs/secret-messages/lab"

export const Route = createFileRoute("/labs/secret-messages")({ component: SecretMessagesLab })
