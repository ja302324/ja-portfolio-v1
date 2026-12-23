import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import "./demos.css"
import "./tf.css"

// A look-only copy of the Tasty Fingers ordering site, built from a written spec of the live
// site's look (colours, type, layout and copy). The menu, prices and pickup details are made up.
// It is not connected to the restaurant's ordering system or to any payment: nothing is ordered,
// held or charged.

const LOGO = "/design/demos/tf-logo.png"
const MIN = 10
const TAX = 0.06

const SECTIONS = [
    { id: "rice", name: "Rice & Mains", note: "Served with fried plantain unless noted.", items: [
        { id: "jollof", name: "Party Jollof Rice", desc: "Smoky tomato rice cooked low and slow, with your choice of protein.", price: 16.99, opts: true },
        { id: "fried", name: "Fried Rice", desc: "Mixed vegetables, liver and shrimp, the Lagos party way.", price: 17.49, opts: true },
        { id: "waakye", name: "Rice & Beans", desc: "Slow cooked beans with rice, stew on the side.", price: 14.99 },
    ] },
    { id: "soups", name: "Soups & Swallow", note: "Pick a swallow: pounded yam, eba or fufu.", items: [
        { id: "egusi", name: "Egusi Soup", desc: "Ground melon seed soup with spinach and assorted meat.", price: 19.99, opts: true },
        { id: "okra", name: "Okra Soup", desc: "Fresh okra with fish and a little heat.", price: 18.49, opts: true },
    ] },
    { id: "grill", name: "From the Grill", note: "Spiced over open flame.", items: [
        { id: "suya", name: "Beef Suya", desc: "Thin sliced beef with yaji spice, onions and tomato.", price: 13.99 },
        { id: "wings", name: "Pepper Wings", desc: "Crispy wings tossed in pepper sauce.", price: 12.49, out: true },
    ] },
    { id: "sides", name: "Sides & Sweets", note: "Made fresh, every time.", items: [
        { id: "plantain", name: "Fried Plantain", desc: "Sweet, ripe and golden.", price: 5.49 },
        { id: "puff", name: "Puff Puff", desc: "Six warm dough balls, lightly sweet.", price: 6.49 },
        { id: "chapman", name: "Chapman", desc: "Fruity house punch with cucumber and orange.", price: 4.99 },
    ] },
]
const ALL = SECTIONS.flatMap(s => s.items)
const PROTEIN = [["Chicken", 0], ["Beef", 0], ["Goat", 2], ["Fish", 3]]
const EXTRAS = [["Extra plantain", 2.5], ["Extra stew", 1.5], ["Moi moi", 3]]
const TIPS = [["10%", 0.1], ["15%", 0.15], ["20%", 0.2], ["No tip", 0]]
const money = (n) => `$${n.toFixed(2)}`

function Stepper({ value, set, min = 0, label }) {
    return (
        <span className="tf-step" role="group" aria-label={label}>
            <button type="button" onClick={() => set(Math.max(min, value - 1))} aria-label="One less">−</button>
            <b>{value}</b>
            <button type="button" onClick={() => set(value + 1)} aria-label="One more">+</button>
        </span>
    )
}

function Photo() {
    return <span className="tf-photo"><img src={LOGO} alt="" onError={(e) => { e.currentTarget.style.display = "none" }} /></span>
}

function OptionsSheet({ item, onClose, onAdd, spring }) {
    const [protein, setProtein] = useState(null)
    const [extras, setExtras] = useState([])
    const [qty, setQty] = useState(1)
    const unit = item.price + (protein ? PROTEIN.find(p => p[0] === protein)[1] : 0) + extras.reduce((s, e) => s + EXTRAS.find(x => x[0] === e)[1], 0)
    return (
        <>
            <motion.div className="tf-dim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div className="tf-sheet" role="dialog" aria-label={item.name} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={spring}>
                <div className="tf-sheet-head">
                    <h3 className="tf-dish">{item.name}</h3>
                    <p className="tf-muted">{item.desc}</p>
                    <button className="tf-x" onClick={onClose} aria-label="Close">×</button>
                </div>
                <div className="tf-sheet-body">
                    <div className="tf-group"><span className="tf-label">Protein</span><span className="tf-badge tf-badge--req">Required</span></div>
                    {PROTEIN.map(([name, add]) => (
                        <button key={name} className={`tf-choice${protein === name ? " is-on" : ""}`} onClick={() => setProtein(name)}>
                            <span>{name}</span><span className="tf-price-sm">{add ? `+${money(add)}` : ""}</span>
                        </button>
                    ))}
                    <div className="tf-group"><span className="tf-label">Add on</span><span className="tf-badge">Optional</span></div>
                    {EXTRAS.map(([name, add]) => (
                        <button key={name} className={`tf-choice${extras.includes(name) ? " is-on" : ""}`} onClick={() => setExtras(extras.includes(name) ? extras.filter(e => e !== name) : [...extras, name])}>
                            <span>{name}</span><span className="tf-price-sm">+{money(add)}</span>
                        </button>
                    ))}
                </div>
                <div className="tf-sheet-foot">
                    <Stepper value={qty} set={setQty} min={1} label="Quantity" />
                    <button className="tf-btn tf-btn--grow" disabled={!protein} onClick={() => onAdd({ id: `${item.id}-${protein}-${extras.join("+")}`, item, qty, unit, opts: [protein, ...extras].join(", ") })}>
                        {protein ? `Add to bag · ${money(unit * qty)}` : "Choose a protein"}
                    </button>
                </div>
            </motion.div>
        </>
    )
}

function Drawer({ lines, setLines, onClose, spring, note }) {
    const [step, setStep] = useState("bag")
    const [tip, setTip] = useState(0.15)
    const sub = lines.reduce((s, l) => s + l.unit * l.qty, 0)
    const tax = sub * TAX
    const tipAmt = (sub + tax) * tip
    const total = sub + tax + tipAmt
    const short = MIN - sub
    const setQty = (id, q) => setLines(q <= 0 ? lines.filter(l => l.id !== id) : lines.map(l => (l.id === id ? { ...l, qty: q } : l)))
    const totals = (
        <dl className="tf-totals">
            <div><dt>Subtotal</dt><dd>{money(sub)}</dd></div>
            <div><dt>Tax (6%)</dt><dd>{money(tax)}</dd></div>
            <div><dt>Tip</dt><dd>{money(tipAmt)}</dd></div>
            <div className="tf-total"><dt>Total</dt><dd>{money(total)}</dd></div>
        </dl>
    )
    return (
        <>
            <motion.div className="tf-dim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside className="tf-drawer" role="dialog" aria-label="Your bag" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={spring}>
                <div className="tf-drawer-head">
                    {step === "checkout" && <button className="tf-back" onClick={() => setStep("bag")} aria-label="Back to bag">←</button>}
                    <h3 className="tf-h">{step === "bag" ? "Your bag" : "Checkout"}</h3>
                    <button className="tf-x tf-x--inline" onClick={onClose} aria-label="Close">×</button>
                </div>
                {lines.length === 0 ? (
                    <div className="tf-empty"><p>Your bag is empty.</p><button className="tf-btn" onClick={onClose}>Browse the menu</button></div>
                ) : step === "bag" ? (
                    <>
                        <ul className="tf-lines">
                            {lines.map(l => (
                                <li key={l.id}>
                                    <div className="tf-line-top"><b className="tf-dish tf-dish--sm">{l.item.name}</b><span className="tf-price">{money(l.unit * l.qty)}</span></div>
                                    {l.opts && <p className="tf-muted">{l.opts}</p>}
                                    <p className="tf-muted">{money(l.unit)} each</p>
                                    <div className="tf-line-acts"><Stepper value={l.qty} set={(q) => setQty(l.id, q)} label={`${l.item.name} quantity`} /><button className="tf-remove" onClick={() => setQty(l.id, 0)}>Remove</button></div>
                                </li>
                            ))}
                        </ul>
                        <p className="tf-label tf-gap">Add a tip</p>
                        <div className="tf-chips">{TIPS.map(([label, v]) => <button key={label} className={`tf-chip${tip === v ? " is-on" : ""}`} onClick={() => setTip(v)}>{label}</button>)}</div>
                        {totals}
                        {short > 0 && <p className="tf-notice">The minimum order is {money(MIN)}. Add {money(short)} more to check out.</p>}
                        <button className="tf-btn tf-btn--wide" disabled={short > 0} onClick={() => setStep("checkout")}>Checkout · {money(total)}</button>
                    </>
                ) : (
                    <form className="tf-form" onSubmit={(e) => { e.preventDefault(); note() }}>
                        <div className="tf-pickup"><b>Pickup</b><p>Ready about 25 min after we accept your order.</p></div>
                        <label><span className="tf-label">Pickup time</span><select><option>As soon as possible</option><option>6:30 PM</option><option>7:00 PM</option></select></label>
                        <label><span className="tf-label">Name</span><input placeholder="Your name" /></label>
                        <label><span className="tf-label">Mobile phone</span><input placeholder="For pickup texts" inputMode="tel" /></label>
                        <label className="tf-check"><input type="checkbox" defaultChecked /> <span>Text me when my order is accepted and ready</span></label>
                        <label><span className="tf-label">Order note</span><textarea rows={3} placeholder="Allergies, extra napkins, anything we should know" /></label>
                        {totals}
                        <p className="tf-muted tf-small">Demo: in the real app your card is only put on hold and charged when the restaurant accepts. Here nothing is sent.</p>
                        <button type="submit" className="tf-btn tf-btn--wide">Continue to payment · {money(total)}</button>
                    </form>
                )}
            </motion.aside>
        </>
    )
}

export default function TastyFingersDemo() {
    const reduce = useReducedMotion()
    const spring = reduce ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 34 }
    const [lines, setLines] = useState([])
    const [sheet, setSheet] = useState(null)
    const [bagOpen, setBagOpen] = useState(false)
    const [active, setActive] = useState(SECTIONS[0].id)
    const [toast, setToast] = useState(false)
    const note = () => { setToast(true); setTimeout(() => setToast(false), 2600) }
    const tabsRef = useRef(null)
    const [bar, setBar] = useState({ left: 0, width: 0 })
    const count = lines.reduce((s, l) => s + l.qty, 0)
    const sub = lines.reduce((s, l) => s + l.unit * l.qty, 0)
    const inBag = useMemo(() => Object.fromEntries(ALL.map(i => [i.id, lines.filter(l => l.item.id === i.id).reduce((s, l) => s + l.qty, 0)])), [lines])

    useEffect(() => {
        const el = tabsRef.current?.querySelector(`[data-tab="${active}"]`)
        if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth })
    }, [active])
    useEffect(() => {
        const io = new IntersectionObserver((es) => es.forEach(e => e.isIntersecting && setActive(e.target.id.replace("tf-", ""))), { rootMargin: "-40% 0px -55% 0px" })
        SECTIONS.forEach(s => { const el = document.getElementById(`tf-${s.id}`); if (el) io.observe(el) })
        return () => io.disconnect()
    }, [])

    const addSimple = (item, q) => {
        const id = item.id
        const rest = lines.filter(l => l.id !== id)
        setLines(q > 0 ? [...rest, { id, item, qty: q, unit: item.price, opts: "" }] : rest)
    }

    return (
        <div className="demo-wrap demo-wrap--light">
            <div className="demo-ribbon">
                <Link to="/design/software">Back to Software</Link>
                <span>Tasty Fingers demo. Same look as the real ordering site, a sample menu and prices. Nothing is ordered or charged.</span>
            </div>
            <div className="tf">
                <header className="tf-top">
                    <Link to="/design/software" className="tf-top-back" aria-label="Back to Software">←</Link>
                    <span className="tf-logo"><img src={LOGO} alt="Tasty Fingers" onError={(e) => { e.currentTarget.replaceWith(Object.assign(document.createElement("b"), { textContent: "TF" })) }} /></span>
                    <span className="tf-top-title">Order online</span>
                    <button className="tf-bagpill" onClick={() => setBagOpen(true)} aria-label={`Bag, ${count} items`}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 7h12l-1 13H7z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
                        <span>Bag{count ? ` · ${count}` : ""}</span>
                    </button>
                </header>
                <section className="tf-intro">
                    <h1 className="tf-h1">Order online</h1>
                    <p className="tf-open"><i /> Ordering open</p>
                    <p className="tf-muted">Sample address · Pickup 11 AM to 9 PM</p>
                    <p className="tf-intro-p">West African home cooking. Made fresh, every time: most dishes take 20 to 40 minutes.</p>
                </section>
                <nav className="tf-tabs" ref={tabsRef} aria-label="Menu sections">
                    {SECTIONS.map(s => (
                        <a key={s.id} href={`#tf-${s.id}`} data-tab={s.id} className={active === s.id ? "is-on" : ""} onClick={() => setActive(s.id)}>{s.name}</a>
                    ))}
                    <motion.i className="tf-tabbar" animate={bar} transition={spring} />
                </nav>
                <main className="tf-menu">
                    {SECTIONS.map(s => (
                        <section key={s.id} id={`tf-${s.id}`} className="tf-section">
                            <h2 className="tf-sec-h">{s.name}</h2>
                            <p className="tf-sec-note">{s.note}</p>
                            <ul className="tf-items">
                                {s.items.map(item => (
                                    <li key={item.id} className={`tf-item${item.out ? " is-out" : ""}`}>
                                        <div className="tf-item-text">
                                            <h3 className="tf-dish">{item.name}</h3>
                                            <p className="tf-muted">{item.desc}</p>
                                            <p><span className="tf-price">{money(item.price)}</span><span className="tf-muted"> · 25 min</span></p>
                                            {item.out ? <p className="tf-out">Out of stock</p>
                                                : item.opts ? (
                                                    <p className="tf-item-acts"><button className="tf-order" onClick={() => setSheet(item)}>Order +</button>{inBag[item.id] > 0 && <span className="tf-inbag">{inBag[item.id]} in bag</span>}</p>
                                                ) : inBag[item.id] > 0 ? (
                                                    <p className="tf-item-acts"><Stepper value={inBag[item.id]} set={(q) => addSimple(item, q)} label={`${item.name} quantity`} /><span className="tf-inbag">{inBag[item.id]} in bag</span></p>
                                                ) : (
                                                    <p className="tf-item-acts"><button className="tf-order" onClick={() => addSimple(item, 1)}>Order +</button></p>
                                                )}
                                        </div>
                                        <Photo />
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                    <p className="tf-fine">Pickup only. Demo menu and prices, made up for this portfolio.</p>
                </main>
                <AnimatePresence>
                    {count > 0 && !bagOpen && !sheet && (
                        <motion.button className="tf-bagbar" onClick={() => setBagOpen(true)} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={spring}>
                            <span className="tf-bagcount">{count}</span><span>View bag</span><span className="tf-bagsub">{money(sub)}</span>
                        </motion.button>
                    )}
                </AnimatePresence>
                <AnimatePresence>
                    {sheet && <OptionsSheet key="sheet" item={sheet} spring={spring} onClose={() => setSheet(null)} onAdd={(line) => {
                        const same = lines.find(l => l.id === line.id)
                        setLines(same ? lines.map(l => (l.id === line.id ? { ...l, qty: l.qty + line.qty } : l)) : [...lines, line])
                        setSheet(null)
                    }} />}
                </AnimatePresence>
                <AnimatePresence>
                    {bagOpen && <Drawer key="bag" lines={lines} setLines={setLines} spring={spring} note={note} onClose={() => setBagOpen(false)} />}
                </AnimatePresence>
            </div>
            {toast && <div className="demo-toast" role="status">This is a demo, so nothing is ordered or charged.</div>}
        </div>
    )
}
