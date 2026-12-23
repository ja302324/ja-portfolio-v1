import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useReducedMotion } from "motion/react"
import PreviewBar from "./PreviewBar"
import "../css/preview.css"

const frames = ["/preview/portrait.jpg", "/preview/korea.jpg", "/preview/josh.jpg", "/preview/sparks.jpg", "/preview/mali.jpg", "/preview/france.jpg"]

const work = [
    { title: "Summer 2026", tag: "Nigeria Basketball, video", image: "/preview/ep1.jpg" },
    { title: "HOPE HQ", tag: "Software, operations hub", text: "Tasks, messages, meetings and reminders for The HOPE Project team." },
    { title: "D'Tigress World Cup", tag: "Gameday and final score", image: "/preview/france.jpg" },
    { title: "Kleos", tag: "Software, AI design companion", text: "Claude writes design directions, paired with Pexels images and Colormind palettes." },
    { title: "D'Tigers AfroBasket", tag: "Announcements", image: "/preview/josh.jpg" },
    { title: "U19 Nigeria", tag: "Tournament content", image: "/preview/mali.jpg" },
]

const ease = [0.16, 1, 0.3, 1]

function useWide() {
    const query = "(min-width: 820px)"
    const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches)
    useEffect(() => {
        const mq = window.matchMedia(query)
        const onChange = e => setWide(e.matches)
        mq.addEventListener("change", onChange)
        return () => mq.removeEventListener("change", onChange)
    }, [])
    return wide
}

function ReelHero() {
    const [index, setIndex] = useState(0)
    const reduce = useReducedMotion()
    useEffect(() => {
        if (reduce) return
        const id = setInterval(() => setIndex(i => (i + 1) % frames.length), 1700)
        return () => clearInterval(id)
    }, [reduce])

    return (
        <section className="rl-hero">
            <AnimatePresence>
                <motion.img
                    key={frames[index]}
                    className="rl-frame"
                    src={frames[index]}
                    alt=""
                    initial={{ opacity: 0, scale: 1.12 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ opacity: { duration: 0.5 }, scale: { duration: 2.4, ease: "linear" } }}
                />
            </AnimatePresence>
            <div className="rl-scrim" />
            <div className="rl-hero-copy">
                <motion.h1
                    initial={{ y: 60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 1, ease, delay: 0.2 }}
                >
                    Jesse Adamu
                </motion.h1>
                <motion.p
                    className="rl-title"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease, delay: 0.6 }}
                >
                    Software engineer <span>and</span> creative.
                </motion.p>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.9 }}
                >
                    I build web apps like HOPE HQ and Green Room, design for Nigeria Basketball, and founded The HOPE Project.
                </motion.p>
            </div>
            <span className="rl-cue" aria-hidden="true">Scroll</span>
        </section>
    )
}

function Card({ item }) {
    return (
        <article className={`rl-card${item.text ? " rl-card--text" : ""}`}>
            {item.image ? <img src={item.image} alt={item.title} loading="lazy" /> : <p className="rl-card-body">{item.text}</p>}
            <div className="rl-card-meta">
                <strong>{item.title}</strong>
                <span>{item.tag}</span>
            </div>
        </article>
    )
}

function PinnedWork() {
    const ref = useRef(null)
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
    const x = useTransform(scrollYProgress, [0, 1], ["0%", "-62%"])
    return (
        <section ref={ref} className="rl-pin">
            <div className="rl-pin-sticky">
                <h2 className="rl-pin-title">Selected work</h2>
                <motion.div className="rl-track" style={{ x }}>
                    {work.map(item => <Card item={item} key={item.title} />)}
                </motion.div>
            </div>
        </section>
    )
}

function SwipeWork() {
    return (
        <section className="rl-swipe">
            <h2 className="rl-pin-title">Selected work</h2>
            <div className="rl-swipe-track">
                {work.map(item => <Card item={item} key={item.title} />)}
            </div>
        </section>
    )
}

export default function Reel() {
    const wide = useWide()
    return (
        <MotionConfig reducedMotion="user">
            <div className="pv rl">
                <ReelHero />
                {wide ? <PinnedWork /> : <SwipeWork />}
                <section className="rl-about">
                    <img src="/preview/about.jpg" alt="Portrait of Jesse Adamu" loading="lazy" />
                    <div>
                        <h2>Creative and in tech</h2>
                        <p>I make content for Nigeria Basketball and build software end to end, from the database to the screen. I'm also working toward coaching.</p>
                        <nav>
                            <a href="mailto:jesseadamu2021@gmail.com">Email</a>
                            <a href="https://www.linkedin.com/in/jesseadamu2/" target="_blank" rel="noreferrer">LinkedIn</a>
                            <a href="https://github.com/ja302324" target="_blank" rel="noreferrer">GitHub</a>
                        </nav>
                    </div>
                </section>
                <PreviewBar />
            </div>
        </MotionConfig>
    )
}
