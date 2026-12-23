import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion, MotionConfig } from "motion/react"
import { designs, screens, EMAIL } from "./data"
import { Screen, Footer, ease } from "./Parts"
import DesignBar from "./DesignBar"
import "../css/design.css"

// Four columns that drift past behind the hero: his designs with his software mixed in.
const columns = [0, 1, 2, 3].map(c => {
    const items = designs.filter((_, i) => i % 4 === c).map(d => ({ kind: "design", ...d }))
    items.splice(1, 0, { kind: "screen", ...screens[c] })
    return items
})

function Wall() {
    return (
        <div className="hm-wall" aria-hidden="true">
            {columns.map((items, c) => (
                <div key={c} className={`hm-col hm-col--${c % 2 ? "down" : "up"}`} style={{ "--dur": `${46 + c * 7}s` }}>
                    {[...items, ...items].map((item, i) =>
                        item.kind === "screen"
                            ? <Screen key={i} screen={item} className="hm-tile hm-tile--screen" />
                            : <img key={i} className="hm-tile" src={item.src} alt="" loading={i < 3 ? "eager" : "lazy"} />
                    )}
                </div>
            ))}
        </div>
    )
}

const doors = [
    { id: "creative", num: "01", name: "Creative", line: "Three years of Nigeria Basketball graphics, video and brand work.", to: "/design/creative", image: "/design/picks/u19-thank-you.jpg" },
    { id: "software", num: "02", name: "Software", line: "HOPE HQ, Green Room, Tasty Fingers ordering and Kleos.", to: "/design/software" },
    { id: "hope", num: "03", name: "The HOPE Project", line: "A basketball talent development project, starting in Nigeria.", to: "/design/hope" },
]

export default function DesignHome() {
    const { hash } = useLocation()
    // Hover grows a door on desktop. On touch screens the first tap opens it wide, the second tap goes in.
    const [openDoor, setOpenDoor] = useState("creative")
    const onDoorTap = (id) => (event) => {
        const touch = window.matchMedia("(hover: none)").matches
        if (touch && openDoor !== id) {
            event.preventDefault()
            setOpenDoor(id)
        }
    }
    useEffect(() => {
        if (!hash) return
        const el = document.querySelector(hash)
        if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 200)
    }, [hash])

    return (
        <MotionConfig reducedMotion="user">
            <div className="ds hm" id="top">
                <header className="ds-top">
                    <Link to="/design" className="ds-logo">JA</Link>
                    <nav>
                        <Link to="/design/creative">Creative</Link>
                        <Link to="/design/software">Software</Link>
                        <Link to="/design/hope">HOPE</Link>
                        <a href="#contact">Contact</a>
                    </nav>
                </header>

                <section className="hm-hero">
                    <Wall />
                    <div className="hm-scrim" aria-hidden="true" />
                    <div className="hm-copy">
                        <motion.p className="ds-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
                            Software engineer, creative, founder of The HOPE Project
                        </motion.p>
                        <motion.h1 className="hm-name" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.1 }}>
                            Jesse <span>Adamu</span>
                        </motion.h1>
                        <motion.p className="hm-title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.3 }}>
                            I build software and I design.
                        </motion.p>
                        <motion.p className="hm-line" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.42 }}>
                            Web apps like HOPE HQ and Green Room. Three years of graphics and video for Nigeria Basketball.
                        </motion.p>
                        <motion.div className="hm-ctas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.55 }}>
                            <a href="#doors" className="ds-btn ds-btn--solid">See the work</a>
                            <a href={`mailto:${EMAIL}`} className="ds-btn">Email me</a>
                        </motion.div>
                    </div>
                    <a href="#doors" className="hm-scroll">Scroll</a>
                </section>

                <section className="hm-doors" id="doors" aria-label="Explore the work">
                    {doors.map((door, i) => (
                        <motion.div
                            key={door.id}
                            className={`hm-door hm-door--${door.id}${openDoor === door.id ? " is-open" : ""}`}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                            transition={{ duration: 0.8, ease, delay: i * 0.08 }}
                        >
                            <Link to={door.to} onClick={onDoorTap(door.id)}>
                                {door.image && <img className="hm-door-img" src={door.image} alt="" loading="lazy" />}
                                {door.id === "software" && (
                                    <pre className="hm-door-code" aria-hidden="true">{[
                                        "$ open hope-hq         next.js",
                                        "$ open green-room      typescript",
                                        "$ open tasty-fingers   stripe",
                                        "$ open kleos           fastapi",
                                    ].join("\n")}</pre>
                                )}
                                {door.id === "hope" && <img className="hm-door-logo" src="/design/hope-logo.svg" alt="" />}
                                <span className="hm-door-num">{door.num}</span>
                                <span className="hm-door-text">
                                    <span className="hm-door-name">{door.name}</span>
                                    <span className="hm-door-line">{door.line}</span>
                                </span>
                                <span className="hm-door-go" aria-hidden="true">Open</span>
                            </Link>
                        </motion.div>
                    ))}
                </section>

                <section className="hm-about" id="about">
                    <motion.figure
                        className="hm-about-photo"
                        initial={{ clipPath: "inset(0 0 100% 0)" }}
                        whileInView={{ clipPath: "inset(0 0 0% 0)" }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, ease }}
                    >
                        <img src="/design/selfie.jpg" alt="Jesse Adamu in the city" loading="lazy" />
                    </motion.figure>
                    <div className="hm-about-copy">
                        <p className="ds-eyebrow">About</p>
                        <h2 className="hm-about-title">Creative <span>and</span> in tech.</h2>
                        <p>I design for Nigeria Basketball and I build software. I finished a B.S. in Computer Science at Wilmington University in May 2026, and I build web apps end to end, from the database to the screen.</p>
                        <p>I founded The HOPE Project to grow basketball talent, starting in Nigeria. I'm learning to coach along the way.</p>
                        <dl className="hm-facts">
                            <div><dt>Builds</dt><dd>React, Next.js, Supabase, Stripe</dd></div>
                            <div><dt>Designs</dt><dd>Sports graphics, brand, video</dd></div>
                            <div><dt>Leads</dt><dd>The HOPE Project</dd></div>
                        </dl>
                    </div>
                </section>

                <Footer />
                <DesignBar />
            </div>
        </MotionConfig>
    )
}
