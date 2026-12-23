import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { motion, AnimatePresence, MotionConfig } from "motion/react"
import PreviewBar from "./PreviewBar"
import "../css/preview.css"

const roles = ["Designer", "Developer", "Founder", "Coach in the making"]

const doors = [
    {
        id: "creative",
        name: "Creative",
        line: "Three years of Nigeria Basketball content, brand work and video.",
        to: "/portfolio",
        image: "/preview/korea.jpg",
    },
    {
        id: "software",
        name: "Software",
        line: "HOPE HQ, Green Room, Tasty Fingers ordering and Kleos.",
        to: "/#engineering-section",
        code: [["hope-hq", "next.js"], ["green-room", "typescript"], ["tasty-fingers", "stripe"], ["kleos", "fastapi"]],
    },
    {
        id: "hope",
        name: "The HOPE Project",
        line: "A basketball talent development project, starting in Nigeria.",
        to: "/preview/doors",
        logo: "/preview/hope-logo.svg",
    },
]

const ease = [0.16, 1, 0.3, 1]

function Letters({ text, delay = 0, className }) {
    return (
        <span className={className} aria-label={text}>
            {text.split("").map((char, i) => (
                <motion.span
                    key={i}
                    aria-hidden="true"
                    style={{ display: "inline-block" }}
                    initial={{ y: "0.6em", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.8, ease, delay: delay + i * 0.05 }}
                >
                    {char}
                </motion.span>
            ))}
        </span>
    )
}

function RoleSwap() {
    const [index, setIndex] = useState(0)
    useEffect(() => {
        const id = setInterval(() => setIndex(i => (i + 1) % roles.length), 2200)
        return () => clearInterval(id)
    }, [])
    return (
        <span className="dr-role">
            <AnimatePresence mode="wait">
                <motion.span
                    key={roles[index]}
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.45, ease }}
                >
                    {roles[index]}
                </motion.span>
            </AnimatePresence>
        </span>
    )
}

export default function Doors() {
    return (
        <MotionConfig reducedMotion="user">
            <div className="pv dr">
                <section className="dr-hero">
                    <motion.div
                        className="dr-photo"
                        initial={{ clipPath: "inset(100% 0 0 0)" }}
                        animate={{ clipPath: "inset(0% 0 0 0)" }}
                        transition={{ duration: 1.1, ease }}
                    >
                        <motion.img
                            className="dr-photo-img"
                            src="/preview/portrait.jpg"
                            alt="Jesse Adamu"
                            initial={{ scale: 1.15 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 1.6, ease }}
                        />
                        <motion.div
                            className="dr-chip dr-chip--code"
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease, delay: 1.1 }}
                            aria-hidden="true"
                        >
                            <span>hope-hq</span>
                            <code>next.js · vercel · ci</code>
                            <em>Live for The HOPE Project team</em>
                        </motion.div>
                        <motion.img
                            className="dr-chip dr-chip--art"
                            src="/preview/korea.jpg"
                            alt=""
                            initial={{ opacity: 0, y: 24, rotate: 4 }}
                            animate={{ opacity: 1, y: 0, rotate: -3 }}
                            transition={{ duration: 0.8, ease, delay: 1.3 }}
                        />
                    </motion.div>

                    <div className="dr-copy">
                        <p className="dr-now">Right now <RoleSwap /></p>
                        <h1 className="dr-name">
                            <Letters text="Jesse" className="dr-name-first" delay={0.2} />
                            <Letters text="ADAMU" className="dr-name-last" delay={0.45} />
                        </h1>
                        <motion.p
                            className="dr-title"
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease, delay: 0.75 }}
                        >
                            Software engineer <span>and</span> creative.
                        </motion.p>
                        <motion.p
                            className="dr-line"
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease, delay: 0.9 }}
                        >
                            I build web apps like HOPE HQ and Green Room, design for Nigeria Basketball, and founded The HOPE Project.
                        </motion.p>
                    </div>
                </section>

                <section className="dr-doors" aria-label="Explore">
                    {doors.map((door, i) => (
                        <motion.div
                            key={door.id}
                            className={`dr-door dr-door--${door.id}`}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                            transition={{ duration: 0.8, ease, delay: i * 0.08 }}
                        >
                            <Link to={door.to}>
                                {door.image && <img className="dr-door-img" src={door.image} alt="" loading="lazy" />}
                                {door.code && (
                                    <pre className="dr-door-code" aria-hidden="true">
                                        {door.code.map(([name, tool]) => `$ open ${name.padEnd(14)}${tool}`).join("\n")}
                                    </pre>
                                )}
                                {door.logo && <img className="dr-door-logo" src={door.logo} alt="" loading="lazy" />}
                                <span className="dr-door-num">{String(i + 1).padStart(2, "0")}</span>
                                <span className="dr-door-text">
                                    <span className="dr-door-name">{door.name}</span>
                                    <span className="dr-door-line">{door.line}</span>
                                </span>
                            </Link>
                        </motion.div>
                    ))}
                </section>

                <footer className="dr-foot">
                    <p>Now: building HOPE HQ and making content for Nigeria Basketball.</p>
                    <nav>
                        <a href="mailto:jesseadamu2021@gmail.com">Email</a>
                        <a href="https://www.linkedin.com/in/jesseadamu2/" target="_blank" rel="noreferrer">LinkedIn</a>
                        <a href="https://github.com/ja302324" target="_blank" rel="noreferrer">GitHub</a>
                        <a href="https://www.instagram.com/jesse.adamu/" target="_blank" rel="noreferrer">Instagram</a>
                    </nav>
                </footer>

                <PreviewBar />
            </div>
        </MotionConfig>
    )
}
