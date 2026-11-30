import { Cameo, Scene } from "./scene"

const dishes = [
    { x: 39, y: 146, color: "#9fa8d9", rim: "#c7c8eb", food: "#dd8d79", width: 32 },
    { x: 34, y: 171, color: "#a2bbae", rim: "#cbddbc", food: "#ddaa5d", width: 39 },
    { x: 27, y: 202, color: "#c58fa5", rim: "#edc2bf", food: "#e3a769", width: 48 }
]

export function CookingArt() {
    return (
        <Scene
            label="Dishes line up beside one glowing oven as the clock nears six"
            sky={["#d7c7e0", "#f5d3ac"]}
        >
            <path d="M0 78h200v88H0z" fill="#f3d8c9" />
            <path
                d="M0 78h200v5H0zm0 28h200v3H0zm0 27h200v3H0zM42 82h3v24h-3zm45 27h3v24h-3zm67-27h3v24h-3zm21 54h3v27h-3z"
                fill="#e5beb9"
            />
            <circle cx="139" cy="44" r="27" fill="#a491bd" opacity=".6" />
            <circle cx="137" cy="40" r="25" fill="#817cae" />
            <circle cx="137" cy="40" r="20" fill="#fff4db" />
            <path d="M135.5 23h3v4h-3zm0 30h3v4h-3zM120 38.5h4v3h-4zm30 0h4v3h-4z" fill="#d6b7c3" />
            <path d="M135 29h3l1 11-3 10-3-1 2-10z" fill="#5d567e" />
            <circle cx="137" cy="40" r="3" fill="#e49278" />
            <path d="M0 176h200v64H0z" fill="#e6b6a2" />
            <path d="M0 206l200-31v41L38 240H0z" fill="#f1c8ad" />
            <path d="M0 117h84v50H0z" fill="#b8a4c9" />
            <path d="M0 117h84v6H0z" fill="#907ea8" />
            <path d="M73 112h96l20 10v80l-23 15H73z" fill="#7e79a5" />
            <path d="M166 122h23v80l-23 15z" fill="#665f8e" />
            <rect x="72" y="118" width="98" height="98" rx="9" fill="#9995c2" />
            <path d="M72 137h98v-9q0-10-10-10H82q-10 0-10 10z" fill="#bbb2d5" />
            <rect x="83" y="144" width="76" height="59" rx="7" fill="#6e5b86" />
            <rect x="90" y="151" width="62" height="44" rx="5" fill="#f5ad75" />
            <path d="M90 183q10-18 31-18t31 18v7q0 5-5 5H95q-5 0-5-5z" fill="#ffdc87" />
            <path d="M96 188h50v4H96z" fill="#cc805f" />
            <path d="M102 186q1-10 12-11h16q10 1 11 11z" fill="#fff0ab" />
            <rect x="100" y="147" width="42" height="5" rx="2.5" fill="#d9c8e3" />
            <circle cx="87" cy="127" r="4" fill="#67658f" />
            <circle cx="101" cy="127" r="4" fill="#67658f" />
            <rect x="129" y="124" width="26" height="6" rx="3" fill="#8480ad" />
            {dishes.map(({ x, y, color, rim, food, width }) => (
                <g key={y} transform={`translate(${x} ${y}) scale(${width / 48})`}>
                    <ellipse cy="12" rx="27" ry="7" fill="#936b8d" opacity=".2" />
                    <path d="M-24 0h48l-5 12q-19 10-38 0z" fill={color} />
                    <ellipse rx="24" ry="9" fill={rim} />
                    <path d="M-16 0q5-12 16-12T16 0Q0 9-16 0z" fill={food} />
                    <ellipse cx="-5" cy="-6" rx="5" ry="2" fill="#fff1c8" opacity=".6" />
                </g>
            ))}
            <Cameo x={153} y={201} mood="reading" />
        </Scene>
    )
}
