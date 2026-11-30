import { Cameo, Scene } from "./scene"

const pages = [
    { x: 39, y: 92, tilt: -13, shade: "#a49fc9", color: "#eee8f6" },
    { x: 160, y: 94, tilt: 13, shade: "#a49fc9", color: "#eee8f6" },
    { x: 27, y: 151, tilt: -10, shade: "#9eabd2", color: "#e9eff7" },
    { x: 104, y: 137, tilt: 6, shade: "#a49fc9", color: "#eee8f6" },
    { x: 170, y: 163, tilt: 13, shade: "#9eabd2", color: "#e9eff7" },
    { x: 69, y: 190, tilt: -8, shade: "#9eabd2", color: "#e9eff7" }
]

function Page({ x, y, tilt, shade, color }: (typeof pages)[number]) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
            <path d="M-13-18H6l12 12v23q0 4-4 4h-27q-4 0-4-4v-31q0-4 4-4" fill={shade} />
            <path d="M-14-21H5l11 11v24q0 4-4 4h-26q-4 0-4-4v-31q0-4 4-4" fill={color} />
            <path d="M5-21v8q0 3 3 3h8zM-12-6h14v3h-14zm0 7H9v3h-21zm0 7h17v3h-17z" fill={shade} />
        </g>
    )
}

export function SearchArt() {
    return (
        <Scene label="One page rises above a web of linked pages" sky={["#b6cce6", "#e1d2e8"]}>
            <circle cx="105" cy="60" r="45" fill="#edebf5" opacity=".65" />
            <path
                d="M0 66c23-19 45-20 70-9 9 4 14 8 21 15H0zm137-4c24-13 42-12 63-3v15h-75z"
                fill="#d8e3f1"
            />
            <path d="M0 130c38-19 64-15 99 5 29-21 70-27 101-12v117H0z" fill="#bdc4e4" />
            <path d="M0 182c36-14 62-14 105 7 31-13 65-16 95-8v59H0z" fill="#c9c3e5" />
            <path d="M0 220q49-18 110-2t90-3v25H0z" fill="#dbd0e9" />
            <g fill="none" stroke="#868eba" strokeWidth="2.5" strokeLinecap="round">
                <path d="M39 92L27 151l42 39 101-27-10-69-56 43-65-45 65-36 56 38M104 137l-35 53m35-53 66 26m-66-26L27 151" />
            </g>
            <path d="M104 125l-12-12h7V99h10v14h7z" fill="#a0a7d6" opacity=".6" />
            <path d="M104 91l-19 19h12v12h14v-12h12z" fill="#6f82ca" />
            {pages.map((page) => (
                <Page key={page.x} {...page} />
            ))}
            <ellipse cx="105" cy="93" rx="25" ry="4" fill="#6f7eb2" opacity=".2" />
            <g transform="translate(105 54) rotate(-6) scale(1.55)">
                <Page x={0} y={0} tilt={0} shade="#7a8cca" color="#fff4dc" />
            </g>
            <Cameo x={133} y={189} mood="found" />
        </Scene>
    )
}
