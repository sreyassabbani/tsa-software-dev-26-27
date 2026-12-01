import { BookOpen, Clock, Lock } from "lucide-react"
import { attack, type Era, years } from "./script"

const dates = Object.keys(years).map(Number)

export function AttackYears({
    era,
    heldEras,
    outcome
}: {
    era: number
    heldEras: readonly number[]
    outcome?: "broken" | "survived"
}) {
    return (
        <figure className="note-archive">
            <figcaption>{attack.timeline}</figcaption>
            <ol>
                {dates.map((date) => {
                    const tried = date === era
                    const read = tried && outcome === "broken"
                    const held = heldEras.includes(date) || (tried && outcome === "survived")
                    const status = read ? "read" : held ? "held" : tried ? "trying" : undefined
                    const Icon = read ? BookOpen : held ? Lock : Clock
                    return (
                        <li
                            key={date}
                            aria-current={tried ? "step" : undefined}
                            data-status={status}
                        >
                            <time dateTime={String(date)}>{date}</time>
                            {status ? (
                                <>
                                    <Icon size={14} aria-hidden="true" />
                                    <span className="sr-only">
                                        {read
                                            ? attack.opened
                                            : held
                                              ? attack.sealed
                                              : attack.trying}
                                    </span>
                                </>
                            ) : null}
                        </li>
                    )
                })}
            </ol>
            <p>{attack.available(years[era as Era].tool)}</p>
        </figure>
    )
}
