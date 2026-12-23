import { NavLink } from "react-router-dom"
import "../css/preview.css"

const options = [
    { to: "/preview/doors", label: "Three Doors" },
    { to: "/preview/reel", label: "The Reel" },
    { to: "/preview/court", label: "The Court" },
]

export default function PreviewBar() {
    return (
        <nav className="pv-bar" aria-label="Design previews">
            <span className="pv-bar-tag">Preview</span>
            {options.map(option => (
                <NavLink key={option.to} to={option.to} className={({ isActive }) => isActive ? "is-active" : undefined}>
                    {option.label}
                </NavLink>
            ))}
        </nav>
    )
}
