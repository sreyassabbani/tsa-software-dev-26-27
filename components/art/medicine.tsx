import { Cameo, Friend, Scene } from "./scene"

export function MedicineArt() {
    return (
        <Scene
            label="A balance scale compares two groups, one beside a pill bottle"
            sky={["#a9c8d6", "#e2e4c8"]}
        >
            <circle cx="52" cy="48" r="28" fill="#fff0bd" />
            <path d="M78 45c16-12 28-10 41-3 22-7 44-4 66 9H72z" fill="#ecf0e1" />
            <path d="M0 94c37-21 67-16 101 4 34-27 64-24 99-12v154H0z" fill="#b3ccbe" />
            <path d="M0 141c42-20 72-17 109 4 31-16 58-22 91-18v113H0z" fill="#cad9bd" />
            <path d="M0 188c60-13 123-7 200 5v47H0z" fill="#e0e3c6" />
            <path d="M0 203l65 2 61 35H0zm161 5 39-10v42h-58z" fill="#c8d6b4" />
            <ellipse cx="101" cy="191" rx="83" ry="14" fill="#738da1" opacity=".16" />
            <path d="M94 90h12v90H94z" fill="#7b7da7" />
            <path d="M83 173h33l14 14H70z" fill="#a6a0c7" />
            <rect x="67" y="184" width="66" height="7" rx="3.5" fill="#797ba5" />
            <path d="M48 92h104a4 4 0 0 1 0 8H48a4 4 0 0 1 0-8z" fill="#837daa" />
            <circle cx="100" cy="96" r="10" fill="#f2bd76" />
            <circle cx="100" cy="96" r="5" fill="#ffdf9e" />
            <path
                d="M49 99h3l-25 65h-5zm0 0h3l27 65h-5zm100 0h3l-25 65h-5zm0 0h3l27 65h-5z"
                fill="#9293b6"
            />
            <Friend x={37} y={126} size={0.82} tilt={-7} color="#aba1d6" shade="#8b80bc" />
            <Friend x={61} y={132} size={0.68} tilt={7} color="#93aee1" shade="#7492c4" />
            <Friend x={140} y={126} size={0.82} tilt={-7} color="#aba1d6" shade="#8b80bc" />
            <Friend
                x={164}
                y={132}
                size={0.68}
                tilt={7}
                color="#93aee1"
                shade="#7492c4"
                look={-1}
            />
            <path d="M17 160h66q-5 19-33 19t-33-19zm100 0h66q-5 19-33 19t-33-19z" fill="#8b86b2" />
            <path d="M19 162h62q-9 8-31 8t-31-8zm100 0h62q-9 8-31 8t-31-8z" fill="#b4add2" />
            <g transform="translate(22 169) rotate(-11)">
                <rect y="8" width="27" height="36" rx="6" fill="#c88b83" />
                <path d="M4 9h19v28q0 5-5 5H8q-4 0-4-5z" fill="#de9a82" />
                <rect x="-2" width="31" height="12" rx="4" fill="#fff0d1" />
                <path d="M0 19h27v14H0z" fill="#ffdfaa" />
                <path d="M10 21h6v4h4v4h-4v3h-6v-3H7v-4h3z" fill="#b17c9e" />
            </g>
            <Cameo x={154} y={188} mood="thinking" />
        </Scene>
    )
}
