import { Friend } from "@/components/art/scene"
import { note } from "./script"

export function NoteArt() {
    return (
        <svg className="note-art" viewBox="0 0 420 172" role="img" aria-label={note.art}>
            <path d="M0 111Q210 42 420 111v61H0Z" fill="#f1dbc1" />
            <path d="M0 132q191-57 420 0v40H0Z" fill="#f7e8d4" />
            <path d="M0 153q199-50 420 1" fill="none" stroke="#ead5bb" />
            <path
                d="M89 65q31-7 48 9m147 28q26-10 50-6"
                fill="none"
                stroke="#9d7760"
                strokeWidth="1.8"
                strokeDasharray="2 6"
                strokeLinecap="round"
            />
            <Friend x={62} y={38} size={1.75} tilt={14} color="#dca88a" shade="#c78b70" />
            <Friend
                x={355}
                y={36}
                size={1.84}
                tilt={-13}
                color="#a4bae5"
                shade="#809ccd"
                look={-1}
            />
            <g transform="translate(131 40) rotate(-9 79 43)">
                <rect x="1" y="8" width="163" height="84" rx="7" fill="#745645" opacity=".19" />
                <rect width="163" height="84" rx="7" fill="#fcf3dc" stroke="#c7a884" />
                <path d="m1 76 70-42h22l69 42" fill="none" stroke="#d6ba97" />
                <path d="M2 4h159L87 52a10 10 0 0 1-11 0Z" fill="#fff9e9" stroke="#d6ba97" />
                <circle cx="81.5" cy="49" r="12" fill="#ff9d83" stroke="#e77658" />
                <path
                    d="m77 49 3 3 6-6"
                    fill="none"
                    stroke="#702b1d"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <text x="81" y="73" textAnchor="middle" className="note-address">
                    {note.to}
                </text>
            </g>
            <text x="56" y="128" textAnchor="middle" className="note-art-name">
                {note.dad}
            </text>
            <text x="362" y="128" textAnchor="middle" className="note-art-name">
                {note.maya}
            </text>
        </svg>
    )
}
