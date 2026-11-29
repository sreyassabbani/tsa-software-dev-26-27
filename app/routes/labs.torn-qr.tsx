import { createFileRoute } from "@tanstack/react-router"
import { TornQrLab } from "@/app/labs/torn-qr/lab"

export const Route = createFileRoute("/labs/torn-qr")({ component: TornQrLab })
