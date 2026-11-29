import { createFileRoute } from "@tanstack/react-router"
import { RecapPractice } from "@/app/challenges/recap-practice"

export const Route = createFileRoute("/recap-practice")({ component: RecapPractice })
