import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion, MotionConfig } from "motion/react"
import { menu } from "./data"
import CourtFloor from "./CourtFloor"
import Ball from "./Ball"
import DesignBar from "./DesignBar"
import "../css/design.css"

// Spots on the court, in percent of the floor. Full court on wide screens, half court on phones.
const wide = {
    home: [50, 24], creative: [19, 50], software: [31, 17],
    hope: [81, 50], about: [69, 17], contact: [69, 84], rest: [38, 72],
}
const narrow = {
    creative: [22, 18], software: [78, 18], home: [50, 36],
    hope: [24, 56], about: [76, 56], contact: [50, 72], rest: [36, 46],
}

function useNarrow() {
    const query = "(max-width: 760px)"
    const [narrowView, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches)
    useEffect(() => {
        const mq = window.matchMedia(query)
        const on = () => setNarrow(mq.matches)
        mq.addEventListener("change", on)
        return () => mq.removeEventListener("change", on)
    }, [])
    return narrowView
}

export default function Entry() {
    const narrowView = useNarrow()
    const spots = narrowView ? narrow : wide
    const [target, setTarget] = useState("rest")
    const navigate = useNavigate()
    const [x, y] = spots[target]

    const go = (item) => (event) => {
        event.preventDefault()
        setTarget(item.id)
        setTimeout(() => navigate(item.to), 900)
    }

    return (
        <MotionConfig reducedMotion="user">
            <main className="ds ct3">
                <img className="ct3-back" src="/design/court-angle.jpg" alt="Jesse Adamu on court in the green Nigeria top" />
                <div className="ct3-back-shade" aria-hidden="true" />

                <header className="ct3-name">
                    <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
                        Jesse <span>Adamu</span>
                    </motion.h1>
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}>
                        Pick a spot on the floor.
                    </motion.p>
                </header>

                <div className="ct3-stage">
                    <div className={`ct3-plane${narrowView ? " ct3-plane--half" : ""}`}>
                        <div className="ct3-apron" aria-hidden="true" />
                        <CourtFloor half={narrowView} />
                        <div className="ct3-gloss" aria-hidden="true" />

                        <nav className="ct3-layer" aria-label="Main">
                            {menu.map((item, i) => {
                                const [mx, my] = spots[item.id]
                                const on = target === item.id
                                return (
                                    <div key={item.id} className={`ct3-spot${on ? " is-on" : ""}`} style={{ left: `${mx}%`, top: `${my}%` }}>
                                        <div className="ct3-up">
                                            <Link
                                                to={item.to}
                                                className="ct3-label"
                                                style={{ animationDelay: `${0.8 + i * 0.08}s` }}
                                                onClick={go(item)}
                                                onMouseEnter={() => setTarget(item.id)}
                                                onMouseLeave={() => setTarget("rest")}
                                                onFocus={() => setTarget(item.id)}
                                            >
                                                {item.label}
                                            </Link>
                                        </div>
                                    </div>
                                )
                            })}

                            <motion.div
                                className={`ct3-ballpos${target !== "rest" ? " on-word" : ""}`}
                                initial={false}
                                animate={{ left: `${x}%`, top: `${y}%` }}
                                transition={{ type: "spring", stiffness: 60, damping: 15 }}
                                aria-hidden="true"
                            >
                                <span className="ct3-shadow" />
                                <div className="ct3-up">
                                    <div className="ct3-bounce"><Ball id="entry" /></div>
                                </div>
                            </motion.div>
                        </nav>
                    </div>
                </div>

                <div className="ct3-floor-shadow" aria-hidden="true" />
                <DesignBar />
            </main>
        </MotionConfig>
    )
}
