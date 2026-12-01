import type { ReactNode } from "react"

export function QuestionArt({ children }: { children: ReactNode }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 96 96" width="96" height="96">
            {children}
        </svg>
    )
}
