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
                <Link to={screen.demo} className="ds-screen-demo">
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

export function Footer() {
    return (
        <footer className="ds-foot" id="contact">
            <motion.div
                className="ds-foot-main"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease }}
            >
                <p className="ds-eyebrow">Contact</p>
                <h2 className="ds-foot-title">Let's build something.</h2>
                <a className="ds-foot-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <p className="ds-foot-line">Hiring, a design job, or The HOPE Project. Email is the fastest way to reach me.</p>
            </motion.div>
            <div className="ds-foot-grid">
                <nav aria-label="Pages">
                    <p className="ds-eyebrow">Pages</p>
                    <Link to="/design">Court</Link>
                    <Link to="/design/home">Home</Link>
                    <Link to="/design/creative">Creative</Link>
                    <Link to="/design/software">Software</Link>
                    <Link to="/design/hope">The HOPE Project</Link>
                </nav>
                <nav aria-label="Elsewhere">
                    <p className="ds-eyebrow">Elsewhere</p>
                    {socials.map(s => (
                        <a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
                    ))}
                </nav>
                <div>
                    <p className="ds-eyebrow">Now</p>
                    <p>Building HOPE HQ and making content for Nigeria Basketball.</p>
                </div>
            </div>
            <div className="ds-foot-base">
                <span>© 2026 Jesse Adamu</span>
                <a href="#top">Back to top</a>
            </div>
        </footer>
    )
}
