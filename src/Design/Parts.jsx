import { Link } from "react-router-dom"
import { motion } from "motion/react"
import { EMAIL, socials } from "./data"

export const ease = [0.16, 1, 0.3, 1]

export function Screen({ screen, className = "" }) {
    return (
        <figure className={`ds-screen ${className}`}>
            <div className="ds-screen-bar" aria-hidden="true">
                <i /><i /><i />
                <span>{screen.name}</span>
            </div>
            {screen.demo ? (
                <Link to={screen.demo} className={`ds-screen-demo${screen.src ? " ds-screen-demo--shot" : ""}`}>
                    {screen.src && <img src={screen.src} alt={`${screen.name} demo, made up data`} loading="lazy" />}
                    <strong>{screen.name}</strong>
                    <span>{screen.note}</span>
                    <em>Try the live demo</em>
                </Link>
            ) : screen.src ? (
                <img src={screen.src} alt={`${screen.name} screen`} loading="lazy" />
            ) : (
                <div className="ds-screen-empty">
                    <strong>{screen.name}</strong>
                    <span>{screen.note}</span>
                    <em>Screenshot goes here, private data blurred</em>
                </div>
            )}
        </figure>
    )
}

function SocialIcon({ label }) {
    if (label === "Instagram") return (
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" /></svg>
    )
    if (label === "GitHub") return (
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.7c-2.7.6-3.3-1.2-3.3-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.1-.2-4.4-1.1-4.4-4.7 0-1 .4-1.9 1-2.6-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 0 1 4.8 0c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.6 1 2.6 0 3.7-2.3 4.5-4.4 4.7.3.3.7.9.7 1.8v2.6c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5Z" /></svg>
    )
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="3.4" height="11" fill="currentColor" /><circle cx="5.2" cy="5.4" r="2" fill="currentColor" /><path fill="currentColor" d="M9.6 9h3.2v1.6c.5-.9 1.7-1.9 3.6-1.9 3.4 0 4 2.2 4 5V20h-3.4v-5.6c0-1.4 0-3.1-1.9-3.1s-2.1 1.5-2.1 3V20H9.6Z" /></svg>
    )
}

const pageLinks = [
    ["Court", "/design"],
    ["Home", "/design/home"],
    ["Creative", "/design/creative"],
    ["Software", "/design/software"],
    ["The HOPE Project", "/design/hope"],
]

export function Footer() {
    return (
        <footer id="contact">
            <section className="ft-talk">
                <div className="ft-head">
                    <p className="ft-label">05 / Let's work together</p>
                    <p className="ft-label ft-label--right">Hiring, design work or The HOPE Project</p>
                </div>
                <div className="ft-grid">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, ease }}
                    >
                        <h2 className="ft-title">Let's build<br />something.</h2>
                        <p className="ft-line">Tell me what you're working on, a role, a design job or a project, and I'll get back to you.</p>
                    </motion.div>
                    <div className="ft-panel">
                        <a className="ft-row ft-row--main" href={`mailto:${EMAIL}`}>
                            <span className="ft-row-label">Email</span>
                            <span className="ft-row-value">{EMAIL}</span>
                            <span className="ft-arrow" aria-hidden="true">↗</span>
                        </a>
                        {socials.map(s => (
                            <a key={s.label} className="ft-row" href={s.href} target="_blank" rel="noreferrer">
                                <span className="ft-row-label">{s.label}</span>
                                <span className="ft-row-value">{s.href.replace("https://", "").replace("www.", "").replace(/\/$/, "")}</span>
                                <span className="ft-arrow" aria-hidden="true">↗</span>
                            </a>
                        ))}
                        <a className="ft-send" href={`mailto:${EMAIL}`}>Email me <span aria-hidden="true">↗</span></a>
                    </div>
                </div>
            </section>
            <section className="ft-base">
                <div className="ft-base-top">
                    <Link to="/design" className="ft-logo"><img src="/design/signature.png" alt="Jesse Adamu" /></Link>
                    <nav className="ft-pages" aria-label="Pages">
                        {pageLinks.map(([label, to], i) => (
                            <Link key={to} to={to} className={i < 2 ? "is-boxed" : ""}>{label}</Link>
                        ))}
                    </nav>
                </div>
                <div className="ft-base-bottom">
                    <span>© 2026 Jesse Adamu</span>
                    <div className="ft-socials">
                        {socials.map(s => (
                            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}><SocialIcon label={s.label} /></a>
                        ))}
                    </div>
                </div>
            </section>
        </footer>
    )
}
