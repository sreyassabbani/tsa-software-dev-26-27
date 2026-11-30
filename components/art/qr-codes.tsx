import { Cameo, Scene } from "./scene"

const finderLocations = [
    [0, 0],
    [40, 0],
    [0, 40]
]

function CodeMark() {
    return (
        <g fill="#4e4977">
            {finderLocations.map(([x, y]) => (
                <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                    <path d="M0 0h20v20H0zm4 4v12h12V4z" fillRule="evenodd" />
                    <rect x="7" y="7" width="6" height="6" />
                </g>
            ))}
            <path d="M25 0h5v10h5v5H25zm0 20h15v5H25zM0 25h10v10H5v-5H0zm15 5h15v5H15zm10 10h10v5h-5v15h-5zm15-10h5v10h10v5H40zm10-5h10v10H50zm-12 25h8v10h-8zm12 0h10v10H50z" />
        </g>
    )
}

export function QrCodesArt() {
    return (
        <Scene
            label="A phone scans a smudged QR poster and shows a check mark"
            sky={["#a8c9e6", "#ddeddf"]}
        >
            <circle cx="151" cy="46" r="28" fill="#fff0bf" />
            <path d="M0 61c37-20 79-14 113 5 25-8 55-6 87 5v13H0z" fill="#e9f0e9" />
            <path d="M0 103c29 0 53 13 71 33 58-38 89-58 129-47v151H0z" fill="#accac2" />
            <path d="M0 150c50-27 88-8 126-15 30-6 54-8 74 1v104H0z" fill="#bdd8c2" />
            <path d="M0 201c59-20 124-24 200-5v44H0z" fill="#d9e4cb" />
            <path d="M0 215c18-10 43-11 72-5L9 240H0z" fill="#c8d8b8" />
            <path d="M27 190v-66h8v66zm68 0v-66h8v66z" fill="#77779c" />
            <g transform="translate(18 75) rotate(-6 49 54)">
                <rect x="3" y="5" width="97" height="105" rx="8" fill="#7f8aab" />
                <rect width="97" height="105" rx="8" fill="#fff6df" />
                <path d="M6 0h84q7 0 7 7v12H0V7q0-7 6-7z" fill="#8886c5" />
                <path d="M10 8h34v4H10z" fill="#e9e1f4" />
                <g transform="translate(16 28)">
                    <CodeMark />
                    <path
                        d="M38 27l14-6 10 3 1 10-6 4 5 5-5 13-10-2-6 4-4-8-12-4 2-11z"
                        fill="#d9c1c2"
                    />
                    <path d="M35 39c6-5 13-6 22-6-1 4-8 4-10 8-6 5-11 4-12-2z" fill="#dec0bb" />
                    <circle cx="29" cy="48" r="2" fill="#c9acae" />
                    <circle cx="60" cy="53" r="2.5" fill="#dec0bb" />
                </g>
            </g>
            <path d="M88 161l35-39 43 59-54-5z" fill="#b0c8ff" opacity=".64" />
            <g transform="translate(115 108) rotate(13 32 48)">
                <rect x="3" y="4" width="62" height="99" rx="11" fill="#73749e" />
                <rect width="62" height="99" rx="11" fill="#4e527e" />
                <rect x="5" y="7" width="52" height="83" rx="7" fill="#e9edfa" />
                <g transform="translate(12 20) scale(.63)" opacity=".48">
                    <CodeMark />
                </g>
                <path
                    d="M10 35h3v-8h8v-3H10zm31-11v3h8v8h3V24zM10 49h3v8h8v3H10zm31 11v-3h8v-8h3v11z"
                    fill="#7c91cf"
                />
                <circle cx="32" cy="64" r="15" fill="#27865f" />
                <path d="M29 67l9-10 3 3-12 12-7-7 3-3z" fill="#fff8e9" />
            </g>
            <Cameo x={41} y={186} mood="impressed" />
        </Scene>
    )
}
