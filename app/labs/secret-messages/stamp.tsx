import { useRef } from "react"

// Three braille cells preserve the 6 × 4 drawing as a short printable signal.
const bits = [0, 3, 1, 4, 2, 5, 6, 7]
const cells = Array.from({ length: 24 }, (_, i) => i)
export function isStamp(s: string) {
    return /^[\u2800-\u28ff]{3}$/u.test(s)
}
function pixel(i: number) {
    const x = i % 6
    return { cell: Math.floor(x / 2), bit: 1 << (bits[Math.floor(i / 6) * 2 + (x % 2)] ?? 0) }
}
function lit(s: string, i: number) {
    const { cell, bit } = pixel(i)
    return Boolean((s.charCodeAt(cell) || 0) & bit)
}
function paint(s: string, i: number, active: boolean) {
    const values = Array.from({ length: 3 }, (_, n) => (isStamp(s) ? s.charCodeAt(n) - 0x2800 : 0))
    const { cell, bit } = pixel(i)
    values[cell] = active ? (values[cell] ?? 0) | bit : (values[cell] ?? 0) & ~bit
    return values.some(Boolean) ? String.fromCharCode(...values.map((v) => v + 0x2800)) : ""
}
export function Ink({ signal }: { signal: string }) {
    if (!isStamp(signal)) return <>{signal}</>
    return (
        <span className="ink-stamp" role="img" aria-label={`Drawn mark ${signal}`}>
            {cells.map((i) => (
                <i key={i} data-on={lit(signal, i)} />
            ))}
        </span>
    )
}

export function StampPad({ value, onChange }: { value: string; onChange: (s: string) => void }) {
    const stroke = useRef<{ id: number; active: boolean; last: number; value: string } | null>(null)
    function visit(i: number) {
        const pen = stroke.current
        if (!pen || i < 0 || i >= 24 || pen.last === i) return
        pen.last = i
        pen.value = paint(pen.value, i, pen.active)
        onChange(pen.value)
    }
    return (
        <fieldset
            className="stamp-pad"
            aria-label="Draw a mark"
            onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0) return
                const i = Number((e.target as HTMLElement).dataset.cell)
                if (!Number.isInteger(i)) return
                e.currentTarget.setPointerCapture(e.pointerId)
                stroke.current = { id: e.pointerId, active: !lit(value, i), last: -1, value }
                visit(i)
            }}
            onPointerMove={(e) => {
                if (stroke.current?.id !== e.pointerId) return
                const r = e.currentTarget.getBoundingClientRect()
                const x = Math.floor(((e.clientX - r.left) * 6) / r.width),
                    y = Math.floor(((e.clientY - r.top) * 4) / r.height)
                if (x >= 0 && x < 6 && y >= 0 && y < 4) visit(x + 6 * y)
            }}
            onLostPointerCapture={() => {
                stroke.current = null
            }}
        >
            {cells.map((i) => (
                <button
                    type="button"
                    key={i}
                    data-cell={i}
                    data-on={lit(value, i)}
                    aria-pressed={lit(value, i)}
                    aria-label={`Row ${1 + Math.floor(i / 6)}, column ${1 + (i % 6)}`}
                    onClick={(e) => {
                        if (e.detail === 0) onChange(paint(value, i, !lit(value, i)))
                    }}
                />
            ))}
        </fieldset>
    )
}
