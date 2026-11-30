import { ClipboardList, ListOrdered, Scale, Star, Strikethrough, Users } from "lucide-react"
import { CrossedOutPlace, RankedBallot, TwoPlaces } from "./voting"

const comparisons = [
    { label: "Ranked ballot", icons: [RankedBallot, ClipboardList, Star, Users] },
    { label: "Crossed-out place", icons: [CrossedOutPlace, Strikethrough, ListOrdered] },
    { label: "Two places", icons: [TwoPlaces, Scale, ListOrdered] }
]

export function VotingIconGallery() {
    return (
        <div id="voting-icons" className="grid gap-4 sm:grid-cols-3">
            {comparisons.map(({ label, icons }) => (
                <figure key={label} className="grid gap-2">
                    <figcaption className="font-semibold">{label}</figcaption>
                    {[16, 20, 24].map((size) => (
                        <div key={size} className="flex min-h-6 items-center gap-2 text-you">
                            <span className="w-6 font-mono text-ink-soft text-xs">{size}</span>
                            {icons.map((Icon) => (
                                <span
                                    key={Icon.displayName}
                                    title={Icon.displayName}
                                    className="grid w-6 place-items-center"
                                >
                                    <Icon size={size} aria-hidden="true" />
                                </span>
                            ))}
                        </div>
                    ))}
                </figure>
            ))}
        </div>
    )
}
