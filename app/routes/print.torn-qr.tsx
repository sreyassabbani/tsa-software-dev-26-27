import { createFileRoute, Link } from "@tanstack/react-router"
import { Printer } from "lucide-react"
import { life, print } from "@/app/labs/torn-qr/script"
import { Button, buttonVariants } from "@/components/ui/button"
import { qrCode } from "@/labs/torn-qr"

export const Route = createFileRoute("/print/torn-qr")({ component: PrintTornQr })

function PrintTornQr() {
    return (
        <main className="mx-auto grid max-w-2xl gap-4 p-5 print:max-w-none print:p-0">
            <style>{"@page { size: auto; margin: 12mm }"}</style>
            <div className="grid gap-3 print:hidden">
                <h1 className="editorial-title">{print.title}</h1>
                <p>{print.introduction}</p>
                <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={() => window.print()}>
                        <Printer aria-hidden="true" size={17} />
                        {print.action}
                    </Button>
                    <Link to="/labs/torn-qr" className={buttonVariants({ tone: "quiet" })}>
                        {life.back}
                    </Link>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                {[1, 2].map((copy) => (
                    <figure key={copy} className="break-inside-avoid text-center">
                        <img
                            src="/print/torn-qr-still-readable.svg"
                            alt={print.alt}
                            className="w-full border border-dashed border-ink-soft"
                            style={{ imageRendering: "pixelated" }}
                        />
                        <figcaption className="mt-1 text-sm">{print.sample(copy)}</figcaption>
                    </figure>
                ))}
            </div>
            <p>{print.outcome}</p>
            <details className="print:hidden">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                    {print.source}
                </summary>
                <p>{print.fact}</p>
                <a
                    href={qrCode.recoverySource}
                    className="inline-flex min-h-11 items-center text-accent underline"
                >
                    {print.reference}
                </a>
            </details>
        </main>
    )
}
