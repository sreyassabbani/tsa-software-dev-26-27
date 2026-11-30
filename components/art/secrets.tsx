import { Cameo, Friend, Scene } from "./scene"

export function SecretsArt() {
    return (
        <Scene
            label="A folded note slides across a dinner table past a curious guest"
            sky={["#aea4c9", "#f8ccb2"]}
        >
            <path d="M100 23h83v87h-83z" fill="#9087b4" />
            <rect x="106" y="29" width="71" height="74" rx="3" fill="#d9c3dd" />
            <circle cx="150" cy="54" r="16" fill="#ffdda7" />
            <path d="M106 77q31-15 71 1v25h-71z" fill="#ae9acf" />
            <path d="M137 29h5v74h-5z" fill="#a397be" />
            <path d="M0 0h45L29 35 0 70z" fill="#c1aacf" />
            <path d="M42 0h4v38h-4z" fill="#8276a7" />
            <path d="M29 52q4-16 15-16t16 16z" fill="#f5c47f" />
            <path d="M29 52h31l58 124H0z" fill="#ffe8a9" opacity=".3" />
            <path d="M50 121Q34 99 48 79q13-23 40-17 22 5 32 23l15 48z" fill="#9183b0" />
            <Friend x={76} y={64} size={1.58} tilt={19} color="#b0a0d8" shade="#9281bd" />
            <Friend x={32} y={117} size={0.95} tilt={16} color="#8eabe1" shade="#718ec9" />
            <Friend
                x={168}
                y={111}
                size={1.08}
                tilt={-12}
                color="#edb384"
                shade="#d59776"
                look={-1}
            />
            <path d="M0 147c52-25 140-25 200 2v91H0z" fill="#bc8796" />
            <path d="M0 150c50-25 146-24 200 1v47c-50 35-147 35-200 2z" fill="#f1bba0" />
            <path d="M0 191c58 34 142 33 200-2v19c-52 33-149 36-200 5z" fill="#d39a8c" />
            <ellipse cx="41" cy="162" rx="25" ry="12" fill="#d49994" />
            <ellipse cx="41" cy="158" rx="23" ry="11" fill="#ffedce" />
            <ellipse cx="41" cy="158" rx="15" ry="6" fill="#eacbbb" />
            <ellipse cx="161" cy="155" rx="23" ry="10" fill="#d49994" />
            <ellipse cx="161" cy="152" rx="22" ry="10" fill="#ffedce" />
            <ellipse cx="161" cy="152" rx="14" ry="5" fill="#eacbbb" />
            <rect
                x="45"
                y="178"
                width="35"
                height="3"
                rx="1.5"
                fill="#fff0d0"
                transform="rotate(-7 45 178)"
            />
            <rect
                x="58"
                y="186"
                width="18"
                height="2"
                rx="1"
                fill="#fff0d0"
                transform="rotate(-7 58 186)"
            />
            <g transform="translate(81 167) rotate(-11)">
                <rect y="6" width="59" height="34" rx="4" fill="#b47b87" opacity=".45" />
                <rect width="59" height="34" rx="4" fill="#fff5d9" />
                <path d="M29 12L2 30q0 4 4 4h47q5 0 6-4z" fill="#f0d9bd" />
                <path d="M0 4q0-4 4-4h51q4 0 4 4L32 21q-3 2-6 0z" fill="#fffaf0" />
                <circle cx="29" cy="20" r="4" fill="#e3877c" />
            </g>
            <Cameo x={149} y={170} mood="reading" />
        </Scene>
    )
}
