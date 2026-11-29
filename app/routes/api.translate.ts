import { createFileRoute } from "@tanstack/react-router"
import { getRequestIP } from "@tanstack/react-start/server"

/** The one server route: a learner's sentence in, checked readings out. */
export const Route = createFileRoute("/api/translate")({
    server: {
        handlers: {
            POST: async ({ request }) => {
                // Loaded here so none of it reaches the browser's bundle.
                const { serveTranslate } = await import("../translator/server")
                return serveTranslate(request, getRequestIP({ xForwardedFor: true }) ?? "unknown")
            }
        }
    }
})
