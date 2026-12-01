import { createFileRoute } from "@tanstack/react-router"
import { IdeaShelf, SnagScore, WelcomeBack, XpStreak } from "@/app/home/dashboard"
import { HomeNav } from "@/app/home/home-nav"
import { Purpose } from "@/app/home/purpose"
import { QuestionCards } from "@/app/home/question-cards"
import { QuestionSheet } from "@/app/home/question-sheet"
import { localDay } from "@/app/lib/learner-record"
import { useLearnerRecord } from "@/app/lib/use-learner-record"
import { Screen } from "@/components/stage/screen"
import { Snag, SnagBubble } from "@/components/stage/snag"

export const Route = createFileRoute("/")({ component: Home })

function Home() {
    const record = useLearnerRecord()
    return (
        <Screen className="home-screen" width="wide" top={<HomeNav />}>
            <section className="home-hero" aria-labelledby="home-title">
                <div className="home-character">
                    <SnagBubble className="home-bubble">
                        Got an idea? I'll find where it breaks.
                    </SnagBubble>
                    <Snag mood="found" size={150} watchPointer />
                </div>
                <div className="home-message">
                    <h1 id="home-title" className="home-title">
                        Every famous idea started as a plain sentence.
                    </h1>
                    <QuestionSheet />
                </div>
            </section>
            <Purpose />
            {record.length > 0 ? (
                <section className="home-dashboard" aria-label="Your progress">
                    <WelcomeBack record={record} />
                    <div className="home-dashboard-stats">
                        <XpStreak record={record} today={localDay(new Date())} />
                        <SnagScore record={record} />
                    </div>
                </section>
            ) : null}
            <QuestionCards record={record} />
            {record.length > 0 ? (
                <div className="home-ideas">
                    <IdeaShelf record={record} />
                </div>
            ) : null}
        </Screen>
    )
}
