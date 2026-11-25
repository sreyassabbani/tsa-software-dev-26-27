import { createFileRoute, Link } from "@tanstack/react-router"
import { AdversaryMark } from "@/components/stage/adversary"
import { Kicker, Screen } from "@/components/stage/screen"
import { PRODUCT_NAME } from "@/lib/site"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
    return (
        <Screen
            top={
                <p className="font-mono text-ink-soft text-xs uppercase tracking-widest">
                    {PRODUCT_NAME} · working name
                </p>
            }
        >
            <section className="mt-10">
                <AdversaryMark size={48} />
                <h1 className="mt-6 font-semibold text-[34px] leading-[1.1] tracking-tight">
                    Invent it. Watch it get attacked. Meet who invented it first.
                </h1>
                <p className="mt-4 text-[17px] text-ink-soft leading-snug">
                    Every lab starts with a real problem. You build an answer from a few pieces, the
                    adversary tries to break it, and history tells you who had the same idea.
                </p>
            </section>

            <section className="mt-10" aria-labelledby="labs">
                <Kicker id="labs">Labs</Kicker>
                <p className="mt-3 rounded-tile border border-rule border-dashed px-4 py-6 text-center text-ink-soft">
                    The first lab is being built.
                </p>
            </section>

            <p className="mt-auto pt-10 text-sm">
                <Link to="/dev" className="text-ink-soft underline underline-offset-4">
                    Component gallery
                </Link>
            </p>
        </Screen>
    )
}
