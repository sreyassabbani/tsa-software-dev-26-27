import { createFileRoute } from "@tanstack/react-router"
import { SecretNoteLab } from "@/app/labs/secret-note/lab"
import "@/app/labs/secret-note/note-theme.css"
import "@/app/labs/secret-note/note-visual.css"
import "@/app/labs/secret-note/note-archive.css"

export const Route = createFileRoute("/labs/telegram")({ component: SecretNoteLab })
