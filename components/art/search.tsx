import { Cameo, Scene } from "./scene"

const pages = [
    { x: 41, y: 100, tilt: -12 },
    { x: 163, y: 102, tilt: 12 },
    { x: 32, y: 163, tilt: -9 },
    { x: 104, y: 151, tilt: 5 },
    { x: 165, y: 169, tilt: 10 },
    { x: 77, y: 199, tilt: -7 }
]

function Page({ x, y, tilt, featured = false }: (typeof pages)[number] & { featured?: boolean }) {
    const shade = featured ? "#657ebe" : "#9b9ac5"
    const paper = featured ? "#fff4dc" : "#eeebf6"
    return (
        <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${featured ? 1.68 : 1})`}>
            <rect x="-18" y="-12" width="40" height="30" rx="5" fill={shade} />
            <rect x="-20" y="-15" width="40" height="30" rx="5" fill={paper} />
            <path d="M-15-15h30a5 5 0 0 1 5 5v2h-40v-2a5 5 0 0 1 5-5z" fill={shade} />
            <path d="M-15-12h3v2h-3zm5 0h3v2h-3z" fill="#fff5e3" />
            <rect
                x="-14"
                y="-3"
                width="10"
                height="12"
                rx="2"
                fill={featured ? "#e8ab78" : "#b7b5d6"}
            />
            <path d="M0-3h13v2H0zm0 5h12v2H0zm0 5h8v2H0z" fill={shade} />
        </g>
    )
}

export function SearchArt() {
    return (
        <Scene label="One page rises above a web of linked pages" sky={["#aecaeb", "#e1d2e8"]}>
            <circle cx="103" cy="58" r="48" fill="#f7e8e8" opacity=".66" />
            <path
                d="M0 62c19-17 42-19 64-10 10 4 19 9 27 17H0zm140 5c20-13 38-13 60-5v15h-77z"
                fill="#d7e2f3"
            />
            <path d="M0 140c42-21 86-23 119 0 26-18 52-24 81-19v119H0z" fill="#b6c0e2" />
            <path d="M0 191c31-17 68-20 108-9 34-15 63-16 92-8v66H0z" fill="#c6bee2" />
            <path d="M0 219c37-11 79-10 121 1 26 6 52 4 79-3v23H0z" fill="#ddd1e8" />
            <path d="M0 228l46-10 29 22H0z" fill="#d1c3e0" />
            <g fill="none" stroke="#868eb9" strokeWidth="2.5" strokeLinecap="round">
                <path d="M41 100l-9 63 45 36 88-30-2-67-59-45-63 43 63 51 59-49m-131 61 72-12 61 18m-88 30 27-48" />
            </g>
            <path d="M104 96l-15 15h9v17h12v-17h9z" fill="#788dcc" />
            <ellipse cx="103" cy="88" rx="30" ry="4" fill="#7a83b4" opacity=".23" />
            {pages.map((page) => (
                <Page key={page.x} {...page} />
            ))}
            <Page x={104} y={56} tilt={-8} featured />
            <Cameo x={133} y={191} mood="found" />
        </Scene>
    )
}
