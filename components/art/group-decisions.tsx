import { Cameo, Friend, Scene } from "./scene"

const restaurants = [
    { name: "Pizza", x: 6, height: 71, wall: "#79779d", sign: "#f6cf8a", awning: "#e38b7f" },
    { name: "Tacos", x: 67, height: 62, wall: "#767f9b", sign: "#f8dda0", awning: "#d6a866" },
    { name: "Thai", x: 128, height: 78, wall: "#756d91", sign: "#f6cc9d", awning: "#aaa5cc" }
]

const friends = [
    { x: 42, y: 129, color: "#92aee1", shade: "#7491c8", tilt: -7 },
    { x: 82, y: 125, color: "#f0c079", shade: "#d5a168", tilt: 5 },
    { x: 123, y: 128, color: "#b0a0d8", shade: "#907eb8", tilt: -4 },
    { x: 158, y: 131, color: "#e7a49a", shade: "#c78487", tilt: 8 },
    { x: 30, y: 177, color: "#e9a599", shade: "#c78487", tilt: -8 },
    { x: 77, y: 174, color: "#ada1db", shade: "#8a7fbc", tilt: 5 },
    { x: 125, y: 177, color: "#88a9dc", shade: "#688bbf", tilt: -5 }
]

export function GroupDecisionsArt() {
    return (
        <Scene
            label="Seven friends hold ranked ballots outside Pizza, Tacos, and Thai at dusk"
            sky={["#a39ac8", "#ffd7b2"]}
        >
            <circle cx="144" cy="41" r="23" fill="#ffe4ae" />
            <path
                d="M0 46c21-22 47-17 64-6 15-3 27 2 37 11H0zm159 13c16-8 28-9 41-6v8h-43z"
                fill="#f4c6c2"
                opacity=".82"
            />
            <path d="M0 91c30-10 56-8 84 4 42-27 77-22 116-11v62H0z" fill="#a78baa" />
            <path d="M0 130c60-13 124-11 200 1v109H0z" fill="#d8abad" />
            <path d="M0 167c41-16 114-22 200-10v83H0z" fill="#ecd0bf" />
            <path d="M63 240l77-39 60 2v37z" fill="#f6dbc7" />
            {restaurants.map(({ name, x, height, wall, sign, awning }) => (
                <g key={name} transform={`translate(${x} ${height})`}>
                    <rect width="66" height={143 - height} rx="5" fill={wall} />
                    <path d={`M56 0h5q5 0 5 5v${138 - height}H56z`} fill="#524d73" opacity=".24" />
                    <rect x="5" y="6" width="49" height="18" rx="4" fill={sign} />
                    <text
                        x="29.5"
                        y="19"
                        textAnchor="middle"
                        fontFamily="sans-serif"
                        fontWeight="700"
                        fontSize="11"
                        fill="#503b57"
                    >
                        {name}
                    </text>
                    <rect x="10" y="32" width="15" height="15" rx="3" fill="#ffe7ac" />
                    <rect x="32" y="32" width="18" height={111 - height} rx="3" fill="#5a527a" />
                    <path d="M6 28h48l6 8H1z" fill={awning} />
                    <path
                        d="M11 28h9l-2 8H8zm17 0h9l1 8H27zm17 0h8l5 8H47z"
                        fill="#fff2d2"
                        opacity=".7"
                    />
                </g>
            ))}
            {friends.map(({ x, y, color, shade, tilt }, index) => (
                <g key={x}>
                    <Friend
                        x={x}
                        y={y}
                        size={index < 4 ? 0.83 : 1}
                        tilt={tilt}
                        color={color}
                        shade={shade}
                        look={tilt < 0 ? 1 : -1}
                    />
                    <g
                        transform={`translate(${x + 5} ${y + (index < 4 ? 20 : 24)}) rotate(${-tilt * 1.5})`}
                    >
                        <rect width="18" height="21" rx="3" fill="#fff5dc" />
                        <path d="M7 5h7v2H7zm0 5h5v2H7zm0 5h4v2H7z" fill="#a090ae" />
                        <path d="M3 5h2v2H3zm0 5h2v2H3zm0 5h2v2H3z" fill="#605174" />
                    </g>
                </g>
            ))}
            <Cameo x={158} y={190} mood="thinking" />
        </Scene>
    )
}
