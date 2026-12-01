import { Utensils } from "lucide-react"
import { type Friend, friends } from "@/labs/fair-elections/dinner"
import { problem } from "./script"

const orders = new Map<string, Friend[]>()
for (const friend of friends) {
    const key = friend.ranking.join(",")
    const group = orders.get(key) ?? []
    group.push(friend)
    orders.set(key, group)
}

export function DinnerTable() {
    return (
        <figure className="dinner-table">
            <figcaption className="dinner-table-caption">
                <Utensils size={18} aria-hidden="true" />
                {problem.ballots}
            </figcaption>
            <ul className="dinner-orders">
                {[...orders].map(([key, group]) => (
                    <li key={key} className="dinner-order">
                        <ul className="dinner-guests">
                            {group.map(({ name }) => (
                                <li key={name} className="dinner-guest">
                                    <span aria-hidden="true" className="dinner-avatar">
                                        {name[0]}
                                    </span>
                                    {name}
                                </li>
                            ))}
                        </ul>
                        <ol className="dinner-ranking">
                            {group[0]?.ranking.map((place, index) => (
                                <li key={place}>
                                    <span className="dinner-rank" aria-hidden="true">
                                        {index + 1}
                                    </span>
                                    {place}
                                </li>
                            ))}
                        </ol>
                    </li>
                ))}
            </ul>
        </figure>
    )
}
