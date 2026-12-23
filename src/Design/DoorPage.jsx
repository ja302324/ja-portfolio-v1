import { useEffect } from "react"
import { Link } from "react-router-dom"
import { motion, MotionConfig } from "motion/react"
import { designs, screens } from "./data"
import { events } from "../data/portfolioWork"
import { engineeringProjects } from "../data/engineering"
import { Screen, Footer, ease } from "./Parts"
import DesignBar from "./DesignBar"
import "../css/design.css"

const pages = {
    software: {
        role: "Software Engineer",
        line: "I build web apps end to end, from the database to the screen.",
        photo: "/design/portrait.jpg",
        position: "50% 30%",
    },
    creative: {
        role: "Designer and Content Lead",
        line: "Three years of graphics, video and brand work for Nigeria Basketball.",
        photo: "/design/selfie.jpg",
        position: "50% 30%",
    },
    hope: {
        role: "Founder of The HOPE Project",
        line: "A basketball talent development project, starting in Nigeria.",
        photo: "/design/court-angle.jpg",
        position: "78% 30%",
    },
}

function Hero({ page }) {
    return (
        <section className="dp-hero">
            <motion.div
                className="dp-photo"
                initial={{ clipPath: "inset(100% 0 0 0)" }}
                animate={{ clipPath: "inset(0% 0 0 0)" }}
                transition={{ duration: 1.1, ease }}
            >
                <motion.img
                    src={page.photo}
                    alt="Jesse Adamu"
                    style={{ objectPosition: page.position }}
                    initial={{ scale: 1.15 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.6, ease }}
                />
            </motion.div>
            <div className="dp-copy">
                <motion.h1 className="dp-name" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.25 }}>
                    Jesse <span>Adamu</span>
                </motion.h1>
                <motion.p className="dp-role" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.45 }}>
                    {page.role}
                </motion.p>
                <motion.p className="dp-line" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.6 }}>
                    {page.line}
                </motion.p>
            </div>
        </section>
    )
}

function SoftwareWork() {
    return (
        <section className="dp-work dp-work--software">
            {engineeringProjects.map((p, i) => (
                <motion.article
                    key={p.id}
                    className="sw-row"
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                    transition={{ duration: 0.8, ease }}
                >
                    <Screen screen={screens.find(s => s.id === p.id)} className="sw-screen" />
                    <div className="sw-text">
                        <p className="ds-eyebrow">{String(i + 1).padStart(2, "0")} · {p.status}</p>
                        <h2>{p.name}</h2>
                        <p className="sw-kind">{p.kind}</p>
                        <p>{p.summary}</p>
                        <p className="sw-role">{p.role}</p>
                        <ul className="sw-stack">{p.stack.map(s => <li key={s}>{s}</li>)}</ul>
                        {p.links.map(l => <a key={l.href} className="ds-btn" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
                    </div>
                </motion.article>
            ))}
        </section>
    )
}

// Behance feel: one cover per project, in the order the site already uses. Each opens into the project.
export function coverOf(event) {
    for (const cat of event.categories) {
        const piece = cat.pieces.find(p => p.type !== "video" && p.image)
        if (piece) return piece.image
    }
    return event.categories[0]?.pieces[0]?.image
}

function CreativeWork() {
    return (
        <section className="dp-work dp-work--creative">
            <div className="cr-head">
                <p className="ds-eyebrow">Picked by Jesse</p>
                <h2>A few favorites.</h2>
            </div>
            <div className="cr-picks">
                {designs.map((d, i) => (
                    <motion.figure
                        key={d.src}
                        className="cr-pick"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease, delay: (i % 4) * 0.06 }}
                    >
                        <img src={d.src} alt={d.title} loading="lazy" />
                        <figcaption>{d.title}</figcaption>
                    </motion.figure>
                ))}
            </div>

            <div className="cr-head cr-head--projects">
                <p className="ds-eyebrow">Projects</p>
                <h2>All the work.</h2>
            </div>
            <div className="be-grid">
                {events.map((event, i) => {
                    const count = event.categories.reduce((n, c) => n + c.pieces.length, 0)
                    return (
                        <motion.div
                            key={event.id}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, ease, delay: (i % 4) * 0.05 }}
                        >
                            <Link to={`/design/creative/${event.id}`} className="be-card">
                                <span className="be-cover"><img src={coverOf(event)} alt="" loading="lazy" /></span>
                                <span className="be-title">{event.title.join(" ")}</span>
                                <span className="be-meta">{count} pieces</span>
                            </Link>
                        </motion.div>
                    )
                })}
            </div>
        </section>
    )
}

// Draft for Jesse's review. Built only from what he and the HOPE brand kit have stated.
const chapters = [
    {
        title: "What HOPE is",
        body: [
            "We build a real path for young basketball talent in Africa, starting in Nigeria.",
            "I founded The HOPE Project, and my co-founder is Adem Bona of the Philadelphia 76ers.",
        ],
    },
    {
        title: "How it works",
        body: [
            "Two tracks. The Player Track is for ages 13 to 18, found through zonal tournaments called the Rise to Hope Classic.",
            "The Pro Development Track is for ages 18 to 35 and trains the people the game needs off the court: referees, analysts, commentators and scouts. Both tracks meet at HOPE Fest.",
        ],
    },
    {
        title: "What comes first",
        body: [
            "HOPE LAB, a creative seminar, because the game is built off the court.",
            "The team runs its work on HOPE HQ, the platform I built for it. Follow along at @hopeprojecthq.",
        ],
    },
]

function HopeWork() {
    return (
        <section className="dp-work dp-work--hope">
            <img className="hp-logo" src="/design/hope-logo.svg" alt="The HOPE Project" />
            <p className="hp-draft">Draft for Jesse's review</p>
            <div className="hp-chapters">
                {chapters.map((c, i) => (
                    <motion.article
                        key={c.title}
                        className="hp-chapter"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease }}
                    >
                        <span className="hp-num">{String(i + 1).padStart(2, "0")}</span>
                        <h2>{c.title}</h2>
                        <div className="hp-body">{c.body.map(line => <p key={line}>{line}</p>)}</div>
                    </motion.article>
                ))}
            </div>
            <a className="ds-btn ds-btn--solid" href="https://www.instagram.com/hopeprojecthq/" target="_blank" rel="noreferrer">Follow @hopeprojecthq</a>
        </section>
    )
}

export default function DoorPage({ kind }) {
    const page = pages[kind]
    useEffect(() => { window.scrollTo(0, 0) }, [kind])
    return (
        <MotionConfig reducedMotion="user">
            <div className={`ds dp dp--${kind}`} id="top">
                <header className="ds-top">
                    <Link to="/design" className="ds-logo">JA</Link>
                    <nav>
                        <Link to="/design/home">Home</Link>
                        <Link to="/design/creative">Creative</Link>
                        <Link to="/design/software">Software</Link>
                        <Link to="/design/hope">HOPE</Link>
                    </nav>
                </header>
                <Hero page={page} />
                {kind === "software" && <SoftwareWork />}
                {kind === "creative" && <CreativeWork />}
                {kind === "hope" && <HopeWork />}
                <Footer />
                <DesignBar />
            </div>
        </MotionConfig>
    )
}
