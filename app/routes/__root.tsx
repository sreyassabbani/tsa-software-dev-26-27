import { createRootRoute, HeadContent, Link, Scripts, useRouter } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { Screen } from "@/components/stage/screen"
import { PRODUCT_DESCRIPTION, PRODUCT_NAME, THEME_COLOR } from "@/lib/site"
import appCss from "../globals.css?url"
import "../offline"

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: "utf-8" },
            {
                name: "viewport",
                content: "width=device-width, initial-scale=1, viewport-fit=cover"
            },
            { name: "theme-color", content: THEME_COLOR },
            { name: "color-scheme", content: "light" },
            { name: "apple-mobile-web-app-capable", content: "yes" },
            { name: "apple-mobile-web-app-status-bar-style", content: "default" },
            { name: "apple-mobile-web-app-title", content: PRODUCT_NAME },
            { title: PRODUCT_NAME },
            { name: "description", content: PRODUCT_DESCRIPTION }
        ],
        links: [
            { rel: "stylesheet", href: appCss },
            { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
            ...(import.meta.env.PROD ? [{ rel: "manifest", href: "/app.webmanifest" }] : [])
        ]
    }),
    shellComponent: RootDocument,
    notFoundComponent: NotFound
})

function RootDocument({ children }: { children: ReactNode }) {
    const router = useRouter()

    return (
        <html lang="en" data-app-shell={router.isShell() ? "" : undefined}>
            <head>
                <HeadContent />
            </head>
            <body className="font-sans antialiased">
                {children}
                <Scripts />
            </body>
        </html>
    )
}

function NotFound() {
    return (
        <Screen>
            <p className="mt-16 font-semibold text-2xl">Nothing here.</p>
            <Link to="/" className="mt-4 text-ink-soft underline underline-offset-4">
                Back to the labs
            </Link>
        </Screen>
    )
}
