import { createFileRoute } from "@tanstack/react-router"
import { ShorterMessagesLab } from "@/app/labs/shorter-messages/lab"

export const Route = createFileRoute("/labs/shorter-messages")({ component: ShorterMessagesLab })
