/** An early attack may leave an ambiguous code standing. */
export function SurvivalHeading({ uniquelyDecodable }: { uniquelyDecodable: boolean }) {
    return uniquelyDecodable ? (
        <p className="mb-4 font-mono text-pass text-xs uppercase tracking-wider">
            ✓ Every message reads one way
        </p>
    ) : (
        <h1 className="editorial-sub">Nothing has broken your code yet</h1>
    )
}
