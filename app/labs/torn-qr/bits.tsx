import { GlyphRow } from "@/components/stage/glyph"
import { formatBits, type QrRule, traceWord, type Word4 } from "@/labs/torn-qr"

/** What a rule sends for one message. Added bits are colored; the message's own are plain. */
export function SentBits({ rule, word }: { rule: QrRule; word: Word4 }) {
    const sent = traceWord(word, rule)
    const text = formatBits(sent.map(({ bit }) => bit))
    return (
        <GlyphRow
            text={text}
            size="sm"
            label={`Sent for ${formatBits(word)}: ${text}`}
            stateAt={(_, index) => (sent[index]?.added ? "active" : "idle")}
        />
    )
}
