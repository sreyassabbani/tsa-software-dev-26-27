import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type ScreenProps = {
    /** A slim header under the status bar. */
    top?: ReactNode
    children: ReactNode
    /** Controls pinned to the bottom, where a thumb reaches. */
    dock?: ReactNode
    className?: string
}

/**
 * A phone-shaped screen. Full width on a phone and a centered column on a
 * tablet or laptop, so the layout we design is the layout a judge holds.
 */
export function Screen({ top, children, dock, className }: ScreenProps) {
    return (
        <div className="flex min-h-dvh justify-center bg-paper text-ink">
            <div className={cn("relative flex min-h-dvh w-full max-w-[440px] flex-col", className)}>
                {top ? (
                    <header className="px-5 pt-[max(env(safe-area-inset-top),1rem)]">{top}</header>
                ) : null}
                <main className="flex flex-1 flex-col px-5 py-4">{children}</main>
                {dock ? (
                    <footer className="sticky bottom-0 border-rule border-t bg-paper/95 px-5 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] backdrop-blur">
                        {dock}
                    </footer>
                ) : null}
            </div>
        </div>
    )
}

/** A small mono label above a section. */
export function Kicker({ children, id }: { children: ReactNode; id?: string }) {
    return (
        <h2 id={id} className="font-mono text-ink-soft text-xs uppercase tracking-widest">
            {children}
        </h2>
    )
}

/** Slim top bar so standalone iOS PWA users always have a one-tap way back to Home. */
export function LabTopBar({ title, detail }: { title: string; detail?: string }) {
    return (
        <div className="flex items-center justify-between gap-3 border-rule border-b pb-2 text-sm">
            <Link
                to="/"
                className="inline-flex min-h-11 items-center text-ink-soft underline underline-offset-4 hover:text-ink"
            >
                ← Home
            </Link>
            <span className="truncate font-mono text-ink-soft text-xs uppercase tracking-wider">
                {detail ? `${title} · ${detail}` : title}
            </span>
        </div>
    )
}
