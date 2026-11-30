import { createFileRoute } from "@tanstack/react-router"
import { ClassVote } from "@/app/challenges/class-vote"
import { ClassCipherWar } from "@/app/challenges/class-war"
import { LabTopBar, Screen } from "@/components/stage/screen"

export const Route = createFileRoute("/classroom")({ component: Classroom })

function Classroom() {
    return (
        <Screen width="wide" top={<LabTopBar title="Classroom" />}>
            <h1 className="scene-title mt-3">Explore ideas together</h1>
            <ClassVote />
            <ClassCipherWar />
        </Screen>
    )
}
