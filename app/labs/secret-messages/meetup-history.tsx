import { Link } from "@tanstack/react-router"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { buttonVariants } from "@/components/ui/button"
import { type NotePair, readSignal, type Spot } from "@/labs/secret-messages/meetup"
import { openSources } from "@/labs/secret-messages/open"
import { Ink } from "./stamp"

export function MeetupHistory({ notes, spot }: { notes: NotePair; spot: Spot }) {
    const repeated = readSignal(notes[0]) === readSignal(notes[1])
    return (
        <Screen
            top={<LabTopBar title="Secret Messages" detail="Archive" />}
            dock={
                <Link to="/recap-practice" className={buttonVariants({ width: "full" })}>
                    Try the recap challenge
                </Link>
            }
        >
            <Kicker>The archive · 1586</Kicker>
            <h1 className="my-3 text-3xl font-semibold">Mary’s key worked like yours</h1>
            <p>
                You gave{" "}
                {repeated ? (
                    <b>
                        <Ink signal={notes[0]} />
                    </b>
                ) : (
                    <>
                        <b>
                            <Ink signal={notes[0]} />
                        </b>{" "}
                        and{" "}
                        <b>
                            <Ink signal={notes[1]} />
                        </b>
                    </>
                )}{" "}
                a private meaning: {spot}.
            </p>
            <figure className="my-5">
                <img
                    width={897}
                    height={1200}
                    src="/images/secret-messages/mary-key.jpg"
                    alt="Mary’s handwritten cipher chart, with signs arranged beside their meanings."
                />
                <figcaption className="pt-2 text-sm">
                    Mary, Queen of Scots used a key that assigned signs to letters and names. Your
                    key assigns signals to meeting places.{" "}
                    <a className="underline" href={`${openSources[0]}#teaching-resource-source-6`}>
                        The National Archives · SP 53/22 f.1
                    </a>
                </figcaption>
            </figure>
            <div className="flex flex-wrap gap-x-5">
                <Link className="py-3 underline" to="/challenges">
                    Weekend challenges
                </Link>
                <Link className="py-3 underline" to="/labs/telegram">
                    Scramble a whole telegram
                </Link>
            </div>
        </Screen>
    )
}
