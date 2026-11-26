import { StartClient } from "@tanstack/react-start/client"
import { StrictMode, startTransition } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"

startTransition(() => {
    const app = (
        <StrictMode>
            <StartClient />
        </StrictMode>
    )

    // The offline shell can boot at any URL and contains no rendered page to hydrate.
    if (document.documentElement.hasAttribute("data-app-shell")) {
        createRoot(document).render(app)
    } else {
        hydrateRoot(document, app)
    }
})
