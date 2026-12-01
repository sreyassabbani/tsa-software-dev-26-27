import { Link } from "@tanstack/react-router"
import { ArrowRight, LayoutGrid } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import type { Rule } from "@/labs/secret-messages/rule"
import { familyOf } from "./found"
import { Letters, Opening } from "./parts"
import { outsideExample } from "./sample"
import { elsewhere } from "./script"

export function FinishCard({ rule, active }: { rule: Rule; active: boolean }) {
    const example = outsideExample(rule, familyOf(rule))
    return (
        <>
            <Opening>{example ? elsewhere.answer : elsewhere.tls.finish}</Opening>
            {example?.kind === "geocache" ? (
                <>
                    <p className="max-w-prose">{example.place.match}</p>
                    <div className="grid gap-2">
                        <Letters label={elsewhere.caption} text={example.sample.back} />
                        <Letters label={example.place.atDistance} text={example.adapted} />
                        <Letters label={example.place.theirs} text={example.place.scrambled} />
                    </div>
                </>
            ) : example ? (
                <>
                    <p className="max-w-prose">{example.place.more}</p>
                    <Letters label={elsewhere.caption} text={example.sample.back} />
                </>
            ) : (
                <p className="max-w-prose">{elsewhere.tls.more}</p>
            )}
            {active ? (
                <div className="flex flex-wrap gap-3">
                    <Link
                        to="/tracks/$trackId"
                        params={{ trackId: "secrets" }}
                        className={buttonVariants()}
                    >
                        {elsewhere.map}
                        <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                    <Link to="/" className={buttonVariants({ tone: "quiet" })}>
                        <LayoutGrid size={18} aria-hidden="true" />
                        {elsewhere.restart}
                    </Link>
                </div>
            ) : null}
        </>
    )
}
