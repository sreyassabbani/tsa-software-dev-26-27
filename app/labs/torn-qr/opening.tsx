import { ArrowDown, ArrowRight, ScanLine, Smartphone } from "lucide-react"
import { sampleMessage } from "@/labs/torn-qr/smudge"
import { opening } from "./script"
import "./viewfinder.css"

const positions = [0, 1, 2, 3] as const
const smudgedSquare = 2

function ZoomStrip({ smudged = false }: { smudged?: boolean }) {
    return (
        <div className="qr-zoom-squares" aria-hidden="true">
            {positions.map((index) => {
                const changed = smudged && index === smudgedSquare
                const bit = changed ? 0 : sampleMessage[index]
                return (
                    <span key={index} data-bit={bit} data-smudged={changed || undefined}>
                        {bit}
                    </span>
                )
            })}
        </div>
    )
}

export function Opening() {
    return (
        <>
            <h1 className="editorial-title">{opening.title}</h1>
            <p>{opening.story}</p>
            <figure className="qr-opening-evidence" aria-label={opening.changed}>
                <div className="qr-viewfinder" aria-hidden="true">
                    <div className="qr-viewfinder-code">
                        <img
                            width={147}
                            height={147}
                            src="/print/torn-qr-still-readable.svg"
                            alt=""
                        />
                    </div>
                    <div className="qr-menu-open">
                        <Smartphone size={15} />
                        {opening.menu}
                    </div>
                </div>
                <ArrowRight className="qr-zoom-arrow" size={20} aria-hidden="true" />
                <div className="qr-zoom">
                    <div className="qr-zoom-legend">
                        <span>
                            <ScanLine size={15} />
                            {opening.zoom}
                        </span>
                        <small>{opening.key}</small>
                    </div>
                    <ZoomStrip />
                    <div className="qr-zoom-changed">
                        <ArrowDown size={15} aria-hidden="true" />
                        {opening.smudged}
                    </div>
                    <ZoomStrip smudged />
                </div>
            </figure>
        </>
    )
}
