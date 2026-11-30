import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/mix")({
    beforeLoad: () => {
        throw redirect({ to: "/" })
    }
})
