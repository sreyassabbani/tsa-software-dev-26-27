import { createFileRoute } from "@tanstack/react-router"
import { ClapPatternsPage } from "@/app/labs/clap-patterns/lab"

export const Route = createFileRoute("/labs/clap-patterns")({ component: ClapPatternsPage })
