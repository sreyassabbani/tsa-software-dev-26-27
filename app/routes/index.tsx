import { createFileRoute, Link } from "@tanstack/react-router"
import { useState } from "react"
import { Screen } from "@/components/stage/screen"
import { dinnerSampleLabel, friends } from "@/labs/fair-elections/dinner"
import { pathways } from "@/labs/pathways"
import { PRODUCT_NAME } from "@/lib/site"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
    const [words, setWords] = useState("")
    const others = pathways.filter(
        (item) => item.lab.kind === "built" && item.id !== "fair-elections"
    )
    const coming = pathways.filter((item) => item.lab.kind === "planned")
    return (
        <Screen
            className="home-screen"
            width="wide"
            top={
                <nav className="top-bar" aria-label="Main navigation">
                    <span className="brand-link">{PRODUCT_NAME}</span>
                    <a className="nav-link" href="#more">
                        More problems
                    </a>
                </nav>
            }
        >
            <section className="home-lead" aria-labelledby="home-title">
                <h1 id="home-title" className="home-title">
                    Where should we eat?
                </h1>
                <p className="home-intro">
                    Write one sentence about how to pick dinner. Watch it count the votes, then try
                    it on a different group.
                </p>
                <p className="dinner-question">
                    Seven friends ranked three places for dinner. How should they choose one?
                </p>
                <div className="dinner-ballots">
                    <p className="dinner-sample">{dinnerSampleLabel}</p>
                    <ul>
                        {friends.map((friend) => (
                            <li key={friend.name}>
                                <strong>{friend.name}</strong>
                                <ol>
                                    {friend.ranking.map((place) => (
                                        <li key={place}>{place}</li>
                                    ))}
                                </ol>
                            </li>
                        ))}
                    </ul>
                </div>
                <form className="dinner-form" action="/labs/fair-elections" method="get">
                    <label htmlFor="dinner-words">
                        How would you decide? Say it in your own words.
                    </label>
                    <textarea
                        id="dinner-words"
                        name="words"
                        rows={2}
                        value={words}
                        onChange={(event) => setWords(event.target.value)}
                    />
                    <div className="dinner-actions">
                        <button type="submit" disabled={!words.trim()}>
                            Continue <span aria-hidden="true">→</span>
                        </button>
                        <a href="/labs/fair-elections?by=hand">Work it out by hand instead</a>
                    </div>
                </form>
            </section>
            <section id="more" className="home-section" aria-labelledby="more-heading">
                <h2 id="more-heading" className="editorial-sub">
                    More problems to work out
                </h2>
                <ul className="more-list">
                    {others.map((item) =>
                        item.lab.kind === "built" ? (
                            <li key={item.id}>
                                <a href={item.lab.route}>
                                    <span className="more-place">{item.door.place}</span>
                                    <span className="more-problem">{item.door.problem}</span>
                                </a>
                            </li>
                        ) : null
                    )}
                </ul>
                {coming.length > 0 && (
                    <p className="more-coming">
                        Coming later:{" "}
                        {coming.map((item) => item.door.place.toLowerCase()).join(", ")}.
                    </p>
                )}
            </section>
            <footer className="home-footer">
                <Link to="/about" className="nav-link">
                    About Reframe <span aria-hidden="true">→</span>
                </Link>
            </footer>
        </Screen>
    )
}
