import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { TrackPage } from "@/app/tracks/page"
import { Screen } from "@/components/stage/screen"
import { buttonVariants } from "@/components/ui/button"
import { tracks } from "@/labs/pathways/tracks"

export const Route = createFileRoute("/tracks/$trackId")({
    loader: ({ params }) => {
        const track = tracks.find(({ id }) => id === params.trackId)
        if (!track) throw notFound()
        return {
            id: track.id,
            field: track.field,
            summary: track.summary,
            steps: track.steps.map(({ id, title, situation, lab }) => ({
                id,
                title,
                situation,
                lab
            }))
        }
    },
    head: ({ loaderData }) => ({ meta: [{ title: loaderData?.field ?? "Nothing here" }] }),
    notFoundComponent: MissingField,
    component: Field
})

function Field() {
    return <TrackPage track={Route.useLoaderData()} />
}

function MissingField() {
    return (
        <Screen>
            <h1 className="editorial-title">Nothing here.</h1>
            <Link
                to="/"
                className={buttonVariants({ tone: "quiet", className: "mt-5 self-start" })}
            >
                Back home
            </Link>
        </Screen>
    )
}
