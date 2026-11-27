import { createFileRoute } from "@tanstack/react-router"
import { Weekend } from "@/app/challenges/story"
export const Route = createFileRoute("/challenges")({ component: () => <Weekend start="chat" /> })
