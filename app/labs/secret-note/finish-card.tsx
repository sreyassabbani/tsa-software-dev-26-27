import { Link } from "@tanstack/react-router"
import { ArrowRight, LayoutGrid, LockOpen } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import type { Rule } from "@/labs/secret-messages/rule"
import { familyOf } from "./found"
import { Letters, More, Opening } from "./parts"
import { outsideExample } from "./sample"
import { elsewhere } from "./script"

export function FinishCard({ rule, active }: { rule: Rule; active: boolean }) {
    const example = outsideExample(rule, familyOf(rule))
    return (
        <>
            <Opening>{example ? elsewhere.answer : elsewhere.tls.finish}</Opening>
            {example ? (
                <>
                    <p>
                        {example.kind === "geocache"
                            ? elsewhere.geocacheEnding
                            : elsewhere.directionsEnding}
                    </p>
                    <div className="note-ending">
                        <Letters label={elsewhere.yours} text={example.sample.scrambled} />
                        <LockOpen size={20} aria-hidden="true" />
                        <Letters label={elsewhere.caption} text={example.sample.back} />
                    </div>
                    {example.kind === "geocache" ? (
                        <More label={elsewhere.how}>
                            <p>{example.place.match}</p>
                            <Letters label={example.place.theirs} text={example.place.scrambled} />
                        </More>
                    ) : (
                        <More label={elsewhere.how}>
                            <p>{example.place.more}</p>
                        </More>
                    )}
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
