import { Link } from "@tanstack/react-router"
import { Info } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { ControlTooltip } from "@/components/ui/icon-button"
import { PRODUCT_NAME } from "@/lib/site"

export function HomeNav() {
    return (
        <nav className="home-nav" aria-label="Main navigation">
            <Link to="/" className={buttonVariants({ tone: "bare", className: "home-wordmark" })}>
                {PRODUCT_NAME}
            </Link>
            <ControlTooltip
                label="About"
                control={
                    <Link
                        className={buttonVariants({ className: "home-nav-about min-w-11 px-2" })}
                        to="/about"
                        aria-label="About"
                    >
                        <Info size={19} aria-hidden="true" />
                    </Link>
                }
            />
        </nav>
    )
}
