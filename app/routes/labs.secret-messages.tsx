import { createFileRoute } from "@tanstack/react-router"
import { Meetup } from "@/app/labs/secret-messages/meetup"

export const Route = createFileRoute("/labs/secret-messages")({ component: Meetup })
