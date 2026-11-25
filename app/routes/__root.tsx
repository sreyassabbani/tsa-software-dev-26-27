import { createRootRoute, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { Screen } from "@/components/stage/screen"
import { PRODUCT_DESCRIPTION, PRODUCT_NAME } from "@/lib/site"
import appCss from "../globals.css?url"

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: "utf-8" },
            {
                name: "viewport",
                content: "width=device-width, initial-scale=1, viewport-fit=cover"
            },
            { name: "theme-color", content: "#faf8f3" },
            { name: "color-scheme", content: "light" },
            { title: PRODUCT_NAME },
            { name: "description", content: PRODUCT_DESCRIPTION }
        ],
        links: [{ rel: "stylesheet", href: appCss }]
    }),
    component: RootComponent,
    notFoundComponent: NotFound
})

function RootComponent() {
    return (
        <RootDocument>
            <Outlet />
        </RootDocument>
    )
}

function RootDocument({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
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
