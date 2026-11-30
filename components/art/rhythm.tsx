import { Cameo, Scene } from "./scene"

const beats = [
    [100, 44],
    [145, 63],
    [164, 108],
    [145, 153],
    [100, 172],
    [55, 153],
    [36, 108],
    [55, 63]
]

export function RhythmArt() {
    return (
        <Scene
            label="Three claps marked on a circle of eight beats around a drum"
            sky={["#c3b7df", "#f3c6bb"]}
        >
            <circle cx="100" cy="107" r="84" fill="#e3d2ee" opacity=".64" />
            <path d="M0 160c26-9 42-4 60 6 32 15 86 12 140-14v88H0z" fill="#b9a4c9" />
            <path d="M0 193c32-8 67-5 93 3 27 9 64 6 107-11v55H0z" fill="#d3b4d1" />
            <path d="M0 223c48-10 93-6 127 1 28 4 51 3 73-5v21H0z" fill="#e7c5d7" />
            <path
                d="M100 42a66 66 0 1 0 0 132 66 66 0 0 0 0-132zm0 3a63 63 0 1 1 0 126 63 63 0 0 1 0-126z"
                fill="#8b79ad"
                fillRule="evenodd"
                opacity=".55"
            />
            <g fill="#79709e">
                {beats.map(([x, y]) => (
                    <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />
                ))}
            </g>
            {[
                [100, 44, 0],
                [164, 108, 87],
                [100, 172, 180]
            ].map(([x, y, tilt]) => (
                <g key={y} transform={`translate(${x} ${y}) rotate(${tilt})`}>
                    <circle r="9" fill="#b8788d" />
                    <circle cy="-1" r="8" fill="#ffdb96" />
                    <path
                        d="M-1.5-17q1.5-3 3 0l1 6h-5zm-9 4q0-3 3-2l4 5-3 2zm18-2q3-1 3 2l-4 5-3-2z"
                        fill="#fff0be"
                    />
                </g>
            ))}
            <ellipse cx="100" cy="141" rx="39" ry="11" fill="#6d5b91" opacity=".23" />
            <path d="M64 103h72l-5 31q-3 13-31 13t-31-13z" fill="#cb7f82" />
            <path d="M106 103h30l-5 31q-3 11-25 13z" fill="#af6c84" />
            <path
                d="M67 115l4 20 12-19 12 26 11-26 12 24 12-24 1-7-13 23-12-24-11 25-11-23-11 17-2-12z"
                fill="#f3b584"
            />
            <ellipse cx="100" cy="102" rx="36" ry="14" fill="#9d6988" />
            <ellipse cx="100" cy="98" rx="36" ry="13" fill="#ffdda2" />
            <ellipse cx="100" cy="97" rx="28" ry="8" fill="#f8c388" />
            <path
                d="M83 92l-14-27a2 2 0 0 1 4-2l16 26zm26-3 17-25a2 2 0 0 1 4 2l-16 26z"
                fill="#8c6d9a"
            />
            <ellipse cx="86" cy="91" rx="5" ry="3.5" fill="#b17a92" transform="rotate(57 86 91)" />
            <ellipse
                cx="111"
                cy="91"
                rx="5"
                ry="3.5"
                fill="#b17a92"
                transform="rotate(-53 111 91)"
            />
            <Cameo x={142} y={191} mood="impressed" />
        </Scene>
    )
}
