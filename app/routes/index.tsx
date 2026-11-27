import { createFileRoute, Link } from "@tanstack/react-router"
import { Kicker, Screen } from "@/components/stage/screen"
import { PRODUCT_NAME } from "@/lib/site"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
    return (
        <Screen
            top={
                <p className="font-mono text-ink-soft text-xs uppercase tracking-widest">
                    {PRODUCT_NAME}
                </p>
            }
        >
            <section className="mt-10">
                <h1 className="mt-6 font-semibold text-[34px] leading-[1.1] tracking-tight">
                    Invent it. Watch it get attacked. Meet who invented it first.
                </h1>
                <p className="mt-4 text-[17px] text-ink-soft leading-snug">
                    Make your own rule and see what someone else can figure out.
                </p>
            </section>

            <section className="mt-10" aria-labelledby="labs">
                <Kicker id="labs">Labs</Kicker>
                <Link
                    to="/labs/secret-messages"
                    className="mt-3 block rounded-tile border border-rule px-4 py-4 outline-none hover:bg-paper-deep focus-visible:ring-2 focus-visible:ring-accent"
                >
                    <span className="block font-semibold text-[19px]">Secret Messages</span>
                    <span className="mt-1 block text-ink-soft">
                        Pass two notes. Keep the meetup between friends.
                    </span>
                </Link>
                <Link className="mt-5 block min-h-11 underline" to="/challenges">
                    Try a challenge
                </Link>
            </section>

            <p className="mt-auto pt-10 text-sm">
                <Link to="/dev" className="text-ink-soft underline underline-offset-4">
                    Component gallery
                </Link>
            </p>
        </Screen>
    )
}
