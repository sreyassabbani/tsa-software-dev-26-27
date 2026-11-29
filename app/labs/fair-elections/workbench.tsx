import type { Dispatch, SetStateAction } from "react"
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { BURLINGTON_FINALISTS, burlingtonSource } from "@/labs/fair-elections"
import { BallotList } from "./ballots"
import { StepsInput, WordsInput } from "./inputs"
import { chosenRule, type Invent } from "./invent"
import { Preview } from "./preview"

type Props = {
    invent: Invent
    era: string
    onChange: Dispatch<SetStateAction<Invent>>
    onTest: () => void
}

export function ElectionWorkbench({ invent, era, onChange, onTest }: Props) {
    const rule = chosenRule(invent)
    const dock = (
        <div className="workbench-actions">
            <Button width="full" disabled={!rule} onClick={onTest}>
                Send it
            </Button>
        </div>
    )

    return (
        <Screen width="wide" top={<LabTopBar title="Fair Elections" detail={era} />} dock={dock}>
            <h1 className="editorial-title">
                How should the group pick one winner from these ranked ballots?
            </h1>
            <p className="mt-3 max-w-prose text-(length:--text-body) text-ink-soft leading-(--leading-body)">
                A ranked ballot lists candidates in a voter’s order: 1st choice, then 2nd, then 3rd.
                Some voters stop early.
            </p>
            <div className="workbench">
                <section aria-label="Your rule">
                    {invent.way === "words" ? (
                        <WordsInput invent={invent} onChange={onChange} />
                    ) : (
                        <StepsInput invent={invent} onChange={onChange} />
                    )}
                </section>

                <div className="workbench-evidence">
                    <section aria-labelledby="burlington-preview">
                        <Kicker id="burlington-preview">
                            Burlington’s 2009 mayor race, ballots reconstructed
                        </Kicker>
                        <div className="mt-3 flex flex-col gap-3">
                            {rule ? (
                                <Preview rule={rule} />
                            ) : (
                                <>
                                    <BallotList
                                        election={BURLINGTON_FINALISTS}
                                        title="The three finalists on 8,980 voters’ ballots"
                                    />
                                    <p className="text-ink-soft text-(length:--text-label)">
                                        Reconstructed from the official counts. Source:{" "}
                                        {burlingtonSource.label}
                                    </p>
                                </>
                            )}
                        </div>
                    </section>

                    <div className="mt-6 mb-2">
                        <AdversaryLine
                            era={era}
                            line="I’ll search small sets of ballots for a result that looks unfair."
                        />
                    </div>
                </div>
            </div>
        </Screen>
    )
}
