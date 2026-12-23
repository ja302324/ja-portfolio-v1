import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { AnimatePresence, motion } from "motion/react"
import { socials } from "./data"

const pages = [
    ["Court", "/design"],
    ["Home", "/design/home"],
    ["Creative", "/design/creative"],
    ["Software", "/design/software"],
    ["The HOPE Project", "/design/hope"],
]
const sections = [
    ["About", "/design/home#about"],
    ["Contact", "#contact"],
]

// A floating box at the top of every page: signature on the left, Menu on the right.
export default function FloatMenu() {
    const [open, setOpen] = useState(false)
    const { pathname, hash } = useLocation()
    useEffect(() => { setOpen(false) }, [pathname, hash])
    useEffect(() => {
        const onKey = (e) => { if (e.key === "Escape") setOpen(false) }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])

    return (
        <div className={`fm${open ? " is-open" : ""}`}>
            <div className="fm-bar">
                <Link to="/design" className="fm-logo" aria-label="Jesse Adamu, back to the court">
                    <img src="/design/signature.png" alt="Jesse Adamu" />
                </Link>
                <button type="button" className="fm-toggle" aria-expanded={open} onClick={() => setOpen(o => !o)}>
                    <span>{open ? "Close" : "Menu"}</span>
                    <span className="fm-icon" aria-hidden="true"><i /><i /></span>
                </button>
            </div>
            <AnimatePresence>
                {open && (
                    <motion.nav
                        className="fm-panel"
                        aria-label="Main"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                    >
                        <p className="fm-label">Pages</p>
                        {pages.map(([label, to]) => (
                            <Link key={to} to={to} className={`fm-link fm-link--big${pathname === to ? " is-here" : ""}`}>
                                {label}<span aria-hidden="true">↗</span>
                            </Link>
                        ))}
                        <p className="fm-label">On this site</p>
                        {sections.map(([label, target]) => {
                            const to = target === "#contact" && pathname === "/design" ? "/design/home#contact" : target
                            return to.startsWith("#")
                                ? <a key={to} href={to} className="fm-link">{label}</a>
                                : <Link key={to} to={to} className="fm-link">{label}</Link>
                        })}
                        <div className="fm-socials">
                            {socials.map(s => <a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}</a>)}
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </div>
    )
}
