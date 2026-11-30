import { createFileRoute } from "@tanstack/react-router"
import { Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { qrCode } from "@/labs/torn-qr"

export const Route = createFileRoute("/print/torn-qr")({ component: PrintTornQr })

// Must match the text encoded in the SVG (see app/print/README.md).
const QR_TEXT = "Still readable. You scribbled on this, and it still read."
const SOURCE = qrCode.standardSource
const COPIES = ["Judge 1", "Judge 2"]

// Presenter prop, linked only from docs/software-dev/demo.md.
function PrintTornQr() {
    return (
        <main className="mx-auto max-w-4xl p-6 print:max-w-none print:p-0">
            <style>{"@page { size: auto; margin: 12mm }"}</style>
            <div className="mb-6 print:hidden">
                <h1 className="font-semibold text-2xl">Torn QR prop</h1>
                <p className="my-2 max-w-prose">
                    Presenter tool. Print on one page at 100% scale, black ink on white paper. Hand
                    each judge a pen: scribble on the code, then scan it with a phone camera.
                </p>
                <Button type="button" onClick={() => window.print()}>
                    <Printer aria-hidden="true" className="size-4" />
                    Print
                </Button>
            </div>
            <div className="grid grid-cols-2 gap-6 print:gap-4">
                {COPIES.map((name) => (
                    <figure key={name} className="break-inside-avoid text-center">
                        <img
                            src="/print/torn-qr-still-readable.svg"
                            alt={`QR code that reads: ${QR_TEXT}`}
                            className="w-full border border-dashed border-ink-soft"
                            style={{ imageRendering: "pixelated" }}
                        />
                        <figcaption className="mt-1 text-sm">{name}: scribble here</figcaption>
                    </figure>
                ))}
            </div>
            <p className="mt-4 text-center text-xs">
                Error-correction level H restores up to about 30% of the code. Source:{" "}
                <a href={SOURCE} className="underline">
                    {SOURCE}
                </a>
            </p>
        </main>
    )
}
