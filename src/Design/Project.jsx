import { useEffect, useState } from "react"
import { Link, useParams, Navigate } from "react-router-dom"
import { motion, AnimatePresence, MotionConfig } from "motion/react"
import { events } from "../data/portfolioWork"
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
    const next = events[(index + 1) % events.length]

    return (
        <MotionConfig reducedMotion="user">
            <div className="ds pj" id="top">
                <header className="ds-top ds-top--solid">
                    <Link to="/design" className="ds-logo">JA</Link>
                    <nav>
                        <Link to="/design/home">Home</Link>
                        <Link to="/design/creative">Creative</Link>
                        <Link to="/design/software">Software</Link>
                        <Link to="/design/hope">HOPE</Link>
                    </nav>
                </header>

                <section className="pj-head">
                    <Link to="/design/creative" className="pj-back">All projects</Link>
                    <p className="ds-eyebrow">{event.number}</p>
                    <h1>{event.title[0]} <span>{event.title[1]}</span></h1>
                    {event.intro && <p className="pj-intro">{event.intro}</p>}
                </section>

                {event.categories.map(cat => (
                    <section key={cat.id} className="pj-cat">
                        <h2>{cat.label}</h2>
                        <div className="pj-grid">
                            {cat.pieces.map((piece, i) => (
                                <motion.button
                                    key={`${cat.id}-${i}`}
                                    type="button"
                                    className={`pj-piece${piece.type === "video" ? " pj-piece--video" : ""}`}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, ease, delay: (i % 4) * 0.04 }}
                                    onClick={() => setOpen(piece)}
                                >
                                    <img src={piece.image} alt={piece.title} loading="lazy" />
                                    {piece.type === "video" && <span className="pj-play">Watch</span>}
                                    <span className="pj-cap">{piece.title}</span>
                                </motion.button>
                            ))}
                        </div>
                    </section>
                ))}

                <Link to={`/design/creative/${next.id}`} className="pj-next">
                    <span className="ds-eyebrow">Next project</span>
                    <span>{next.title.join(" ")}</span>
                </Link>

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
