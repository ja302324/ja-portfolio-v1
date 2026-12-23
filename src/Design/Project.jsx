import { useEffect, useState } from "react"
import { Link, useParams, Navigate } from "react-router-dom"
import { motion, AnimatePresence, MotionConfig } from "motion/react"
import { events } from "../data/portfolioWork"
import { coverOf } from "./DoorPage"
import { Footer, ease } from "./Parts"
import DesignBar from "./DesignBar"
import "../css/design.css"

export default function Project() {
    const { id } = useParams()
    const index = events.findIndex(e => e.id === id)
    const [open, setOpen] = useState(null)
    useEffect(() => { window.scrollTo(0, 0) }, [id])
    useEffect(() => {
        const onKey = (e) => { if (e.key === "Escape") setOpen(null) }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])
    if (index < 0) return <Navigate to="/design/creative" replace />
    const event = events[index]

    return (
        <MotionConfig reducedMotion="user">
            <div className="ds pj" id="top">

                <section className="bh-head">
                    <Link to="/design/creative" className="pj-back">All projects</Link>
                    <h1 className="bh-title">{event.title.join(" ")}</h1>
                    <div className="bh-owner">
                        <img src="/design/portrait.jpg" alt="" />
                        <span>Jesse Adamu</span>
                        <em>{event.categories.reduce((n, c) => n + c.pieces.length, 0)} pieces</em>
                    </div>
                    <ul className="bh-tags">{event.categories.map(c => <li key={c.id}>{c.label}</li>)}</ul>
                </section>

                <article className="bh-body">
                    {event.intro && <p className="bh-intro">{event.intro}</p>}
                    {event.categories.map(cat => (
                        <section key={cat.id} className="bh-module">
                            <h2 className="bh-module-title">{cat.label}<span>{cat.pieces.length}</span></h2>
                            <div className={`bh-stack bh-stack--${cat.pieces.length === 1 ? 1 : cat.pieces.length % 2 === 0 && cat.pieces.length < 6 ? 2 : 3}${cat.pieces.every(pc => pc.type === "video") ? " bh-stack--video" : ""}`}>
                                {cat.pieces.map((piece, i) => (
                                    <motion.button
                                        key={`${cat.id}-${i}`}
                                        type="button"
                                        className={`bh-piece${piece.type === "video" ? " bh-piece--video" : ""}`}
                                        initial={{ opacity: 0, y: 24 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                                        transition={{ duration: 0.6, ease }}
                                        onClick={() => setOpen(piece)}
                                    >
                                        <img src={piece.image} alt={piece.title} loading="lazy" />
                                        {piece.type === "video" && <span className="pj-play">Watch</span>}
                                        <span className="bh-cap">{piece.title}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </section>
                    ))}
                </article>

                <section className="bh-more">
                    <div className="bh-more-head">
                        <img src="/design/portrait.jpg" alt="" />
                        <div><strong>Jesse Adamu</strong><span>More projects</span></div>
                    </div>
                    <div className="be-grid">
                        {[1, 2, 3, 4].map(k => events[(index + k) % events.length]).map(ev => (
                            <Link key={ev.id} to={`/design/creative/${ev.id}`} className="be-card">
                                <span className="be-cover"><img src={coverOf(ev)} alt="" loading="lazy" /><span className="be-hover">{ev.title.join(" ")}</span></span>
                                <span className="be-title">{ev.title.join(" ")}</span>
                                <span className="be-owner">Jesse Adamu</span>
                            </Link>
                        ))}
                    </div>
                </section>

                <AnimatePresence>
                    {open && (
                        <motion.div
                            className="pj-light"
                            role="dialog"
                            aria-label={open.title}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setOpen(null)}
                        >
                            {open.type === "video" ? (
                                <motion.div
                                    className="pj-player"
                                    onClick={(e) => e.stopPropagation()}
                                    initial={{ scale: 0.94 }}
                                    animate={{ scale: 1 }}
                                    transition={{ duration: 0.4, ease }}
                                >
                                    <iframe
                                        src={`https://www.youtube-nocookie.com/embed/${open.videoId}?autoplay=1&playsinline=1&rel=0`}
                                        title={open.title}
                                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                                        allowFullScreen
                                    />
                                </motion.div>
                            ) : (
                                <motion.img
                                    src={open.image}
                                    alt={open.title}
                                    initial={{ scale: 0.94 }}
                                    animate={{ scale: 1 }}
                                    transition={{ duration: 0.4, ease }}
                                />
                            )}
                            <p>{open.title} <span>{open.meta}</span></p>
                            <button type="button" className="pj-close" onClick={() => setOpen(null)}>Close</button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <Footer />
                <DesignBar />
            </div>
        </MotionConfig>
    )
}
