import { Link } from "@tanstack/react-router"
import { Info, UserRound } from "lucide-react"
import type { ReactNode } from "react"
import { buttonVariants } from "@/components/ui/button"
import { PRODUCT_NAME } from "@/lib/site"
import { cn } from "@/lib/utils"

type ScreenProps = {
    top?: ReactNode
    children: ReactNode
    dock?: ReactNode
    width?: "reading" | "wide" | "lab"
    className?: string
}

export function Screen({ top, children, dock, width = "reading", className }: ScreenProps) {
    return (
        <div className={cn("screen", className)} data-width={width}>
            <a href="#main-content" className="skip-link">
                Skip to content
            </a>
            {top ? (
                <header className="screen-header">
                    {top}
                    <Link
                        to="/you"
                        aria-label="Your profile"
                        className={buttonVariants({ className: "min-w-11 px-2" })}
                    >
                        <UserRound size={19} aria-hidden="true" />
                    </Link>
                </header>
            ) : null}
            <main id="main-content" className="screen-body" tabIndex={-1}>
                {children}
            </main>
            {dock ? <footer className="screen-dock">{dock}</footer> : null}
        </div>
    )
}

export function Kicker({ children, id }: { children: ReactNode; id?: string }) {
    return (
        <h2 id={id} className="section-label">
            {children}
        </h2>
    )
}

export function LabTopBar({
    title,
    detail,
    action
}: {
    title?: string
    detail?: string
    action?: ReactNode
}) {
    return (
        <div className="top-bar">
            <Link
                to="/"
                aria-label="Home"
                className={buttonVariants({ tone: "bare", className: "brand-link" })}
            >
                <span aria-hidden="true">←</span>
                {PRODUCT_NAME}
            </Link>
            <div className="top-bar-context">
                {title ? <span>{title}</span> : null}
                {detail ? <span className="top-bar-detail">{detail}</span> : null}
            </div>
            {action}
            <Link
                to="/about"
                aria-label="About"
                className={buttonVariants({ tone: "bare", className: "min-w-11 px-2" })}
            >
                <Info size={20} aria-hidden="true" />
            </Link>
        </div>
    )
}
