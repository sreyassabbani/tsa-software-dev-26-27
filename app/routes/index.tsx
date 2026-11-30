import { createFileRoute, Link } from "@tanstack/react-router"
import { useState } from "react"
import { Screen } from "@/components/stage/screen"
import { dinnerSampleLabel, friends } from "@/labs/fair-elections/dinner"
import { pathways } from "@/labs/pathways"
import { PRODUCT_NAME } from "@/lib/site"

export const Route = createFileRoute("/")({ component: Home })

const titles: Readonly<Record<string, string>> = {
    "secret-messages": "Secret Messages",
    telegram: "Telegram",
    "torn-qr": "Torn QR Codes",
    "fair-elections": "Fair Elections",
    "shorter-messages": "Shorter Messages",
    "secrets-in-public": "Secrets in Public",
    "ranking-web": "Ranking the Web",
    "school-match": "Who Gets Which School"
}

const groups: Readonly<Record<string, string>> = {
    "secret-messages": "Friends and messages",
    telegram: "Friends and messages",
    "shorter-messages": "Friends and messages",
    "secrets-in-public": "Friends and messages",
    "torn-qr": "Everyday technology",
    "ranking-web": "Everyday technology",
    "fair-elections": "Community decisions",
    "school-match": "Community decisions"
}

function Home() {
    const [words, setWords] = useState("")
    const places = [
        ...new Set(
            pathways
                .filter((item) => item.lab.kind === "built")
                .map((item) => groups[item.id] ?? item.door.place)
        )
    ]
    return (
        <Screen
            className="home-screen"
            width="wide"
            top={
                <nav className="top-bar" aria-label="Main navigation">
                    <span className="brand-link">{PRODUCT_NAME}</span>
                    <a className="nav-link" href="#labs">
                        All problems
                    </a>
                </nav>
            }
        >
            <section className="home-lead" aria-labelledby="home-title">
                <h1 id="home-title" className="home-title">
                    Where should we eat?
                </h1>
                <p className="home-intro">Describe your solution and see it put to the test.</p>
                <p className="dinner-question">
                    Seven friends ranked three places for dinner. How should they choose one?
                </p>
                <div className="dinner-ballots">
                    <p className="dinner-sample">{dinnerSampleLabel} · choices in order</p>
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
                        <a href="/labs/fair-elections">Work it out by hand instead</a>
                    </div>
                </form>
            </section>
            <section aria-label="More problems" className="door-grid">
                {pathways
                    .filter((item) => item.id !== "fair-elections")
                    .map((item) => {
                        const content = (
                            <>
                                <span className="door-place">{item.door.place}</span>
                                <span className="door-problem">{item.door.problem}</span>
                                <span className="door-action">
                                    {item.lab.kind === "built" ? (
                                        <>
                                            Try it <span aria-hidden="true">→</span>
                                        </>
                                    ) : (
                                        "Coming soon"
                                    )}
                                </span>
                            </>
                        )
                        return item.lab.kind === "built" ? (
                            <a className="door-card" href={item.lab.route} key={item.id}>
                                {content}
                            </a>
                        ) : (
                            <div className="door-card door-coming" key={item.id}>
                                {content}
                            </div>
                        )
                    })}
            </section>
            <section id="labs" className="home-section" aria-labelledby="labs-heading">
                <h2 id="labs-heading" className="editorial-sub">
                    All problems
                </h2>
                <div className="home-groups">
                    {places.map((place) => (
                        <section key={place}>
                            <h3>{place}</h3>
                            <ul>
                                {pathways
                                    .filter(
                                        (item) =>
                                            item.lab.kind === "built" &&
                                            (groups[item.id] ?? item.door.place) === place
                                    )
                                    .map(
                                        (item) =>
                                            item.lab.kind === "built" && (
                                                <li key={item.id}>
                                                    <a
                                                        href={item.lab.route}
                                                        className="home-lab-chip"
                                                    >
                                                        {titles[item.id] ?? item.door.problem}{" "}
                                                        <span aria-hidden="true">→</span>
                                                    </a>
                                                </li>
                                            )
                                    )}
                            </ul>
                        </section>
                    ))}
                </div>
            </section>
            <footer className="home-footer">
                <Link to="/about" className="nav-link">
                    About Reframe <span aria-hidden="true">→</span>
                </Link>
            </footer>
        </Screen>
    )
}
