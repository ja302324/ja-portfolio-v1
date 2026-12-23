import { Link } from "react-router-dom"
import "../css/preview.css"

const options = [
    { to: "/preview/doors", name: "Three Doors", line: "Short home page, three doors into Creative, Software and The HOPE Project." },
    { to: "/preview/reel", name: "The Reel", line: "Opens like a highlight reel, work slides sideways as you scroll." },
    { to: "/preview/court", name: "The Court", line: "A 3D basketball court you can play with, three spots to explore." },
]

export default function PreviewIndex() {
    return (
        <main className="pv-index">
            <p className="pv-index-kicker">jesseadamu.com redesign</p>
            <h1>Three directions</h1>
            <ol>
                {options.map((option, i) => (
                    <li key={option.to}>
                        <Link to={option.to}>
                            <span className="pv-index-num">{String(i + 1).padStart(2, "0")}</span>
                            <span className="pv-index-name">{option.name}</span>
                            <span className="pv-index-line">{option.line}</span>
                        </Link>
                    </li>
                ))}
            </ol>
            <p className="pv-index-note">Home pages only, built quickly to compare. Inner pages come after you pick.</p>
        </main>
    )
}
