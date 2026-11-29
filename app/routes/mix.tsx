import { createFileRoute } from "@tanstack/react-router"
import { MixedPractice } from "@/app/challenges/mixed-practice"

export const Route = createFileRoute("/mix")({ component: MixedPractice })
