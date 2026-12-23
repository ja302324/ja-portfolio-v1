import { NavLink } from "react-router-dom"

const pages = [
    ["Court", "/design"],
    ["Home", "/design/home"],
    ["Creative", "/design/creative"],
    ["Software", "/design/software"],
    ["HOPE", "/design/hope"],
]

export default function DesignBar() {
    return (
        <nav className="ds-bar" aria-label="Design preview pages">
            <span className="ds-bar-tag">Design preview</span>
            {pages.map(([label, to]) => (
                <NavLink key={to} to={to} end>{label}</NavLink>
            ))}
        </nav>
    )
}
