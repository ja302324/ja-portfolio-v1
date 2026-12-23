import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion, MotionConfig } from "motion/react"
import { menu } from "./data"
import DesignBar from "./DesignBar"
import "../css/design.css"

// Spots on the empty wood of the overhead court photo, in viewport percent.
const wide = {
    home: [9, 30], creative: [11, 50], software: [8, 70],
    hope: [84, 26], about: [88, 52], contact: [83, 76], rest: [20, 86],
}
const narrow = {
    home: [14, 66], creative: [54, 66], software: [14, 75],
    hope: [54, 75], about: [14, 84], contact: [54, 84], rest: [22, 22],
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

function Ball() {
    // Seen from above, a bounce reads as the ball growing toward you and shrinking onto the floor.
    return (
        <svg className="ct2-ball-svg" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
                <radialGradient id="ballShade" cx="38%" cy="34%" r="70%">
                    <stop offset="0%" stopColor="#f49a4f" />
                    <stop offset="60%" stopColor="#d2631f" />
                    <stop offset="100%" stopColor="#8f3a0e" />
                </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="47" fill="url(#ballShade)" />
            <g fill="none" stroke="#2a1306" strokeWidth="2.6" strokeLinecap="round">
                <path d="M50 3 V97" />
                <path d="M3 50 H97" />
                <path d="M18 14 C34 32 34 68 18 86" />
                <path d="M82 14 C66 32 66 68 82 86" />
            </g>
        </svg>
    )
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
        setTimeout(() => navigate(item.to), 520)
    }

    return (
        <MotionConfig reducedMotion="user">
            <main className="ds ct2">
                <motion.img
                    className="ct2-floor"
                    src="/design/court.jpg"
                    alt="Jesse Adamu, in the green Nigeria top, guarding on court"
                    initial={{ scale: 1.08, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                />
                <div className="ct2-shade" aria-hidden="true" />

                <header className="ct2-name">
                    <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
                        Jesse <span>Adamu</span>
                    </motion.h1>
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.8 }}>
                        Pick a spot on the floor.
                    </motion.p>
                </header>

                <nav className="ct2-menu" aria-label="Main">
                    {menu.map((item, i) => {
                        const [mx, my] = spots[item.id]
                        return (
                            <motion.div
                                key={item.id}
                                className={`ct2-spot${target === item.id ? " is-on" : ""}`}
                                style={{ left: `${mx}%`, top: `${my}%` }}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.9 + i * 0.08, duration: 0.6 }}
                                onMouseEnter={() => setTarget(item.id)}
                                onMouseLeave={() => setTarget("rest")}
                            >
                                <span className="ct2-mark" aria-hidden="true" />
                                <Link to={item.to} onClick={go(item)} onFocus={() => setTarget(item.id)}>
                                    <span className="ct2-num">{String(i + 1).padStart(2, "0")}</span>
                                    {item.label}
                                </Link>
                            </motion.div>
                        )
                    })}
                </nav>

                <motion.div
                    className="ct2-ball"
                    initial={false}
                    animate={{ left: `${x}%`, top: `${y}%` }}
                    transition={{ type: "spring", stiffness: 70, damping: 16 }}
                    aria-hidden="true"
                >
                    <motion.div
                        className="ct2-ball-inner"
                        animate={{ scale: [1, 1.42, 1], x: [0, -10, 0], y: [0, -14, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: ["easeOut", "easeIn"], times: [0, 0.5, 1] }}
                    >
                        <Ball />
                    </motion.div>
                    <motion.span
                        className="ct2-ball-shadow"
                        animate={{ scale: [1, 0.7, 1], opacity: [0.55, 0.25, 0.55] }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: ["easeOut", "easeIn"], times: [0, 0.5, 1] }}
                    />
                </motion.div>

                <DesignBar />
            </main>
        </MotionConfig>
    )
}
