import { createFileRoute } from "@tanstack/react-router"
import { SecretNoteLab } from "@/app/labs/secret-note/lab"
import "@/app/labs/fair-elections/dinner-theme.css"
import "@/app/labs/secret-note/note-theme.css"

export const Route = createFileRoute("/labs/telegram")({ component: SecretNoteLab })
