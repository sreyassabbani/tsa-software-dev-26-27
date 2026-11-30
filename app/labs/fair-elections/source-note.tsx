import { burlingtonSource } from "@/labs/fair-elections"

const link = "underline underline-offset-2"

/** Said wherever the Burlington ballots show, so they are never mistaken for the real ones. */
export function SourceNote() {
    return (
        <p className="text-ink-soft text-(length:--text-label)">
            {burlingtonSource.label} Counts:{" "}
            <a className={link} href={burlingtonSource.source} target="_blank" rel="noreferrer">
                {burlingtonSource.sourceLabel}
            </a>
            . Real ballots:{" "}
            <a
                className={link}
                href={burlingtonSource.ballotsSource}
                target="_blank"
                rel="noreferrer"
            >
                PrefLib
            </a>
            .
        </p>
    )
}
