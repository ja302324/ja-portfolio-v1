import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import "./demos.css"
import "./gr.css"

// A look-only copy of Green Room, built on Green Room's own layout, colours, logo and menu.
// Every player, school and stat here is made up. It talks to no database or API,
// and nothing you click is saved.

const players = [
    { id: 1, name: "Ada Mbeki", pos: "Guard", g: "G", school: "Lakeview State", league: "Summit League", cls: "Jr", ht: "5-9", ppg: 17.4, rpg: 4.1, apg: 5.6, ts: 58.2, move: ["up", 18] },
    { id: 2, name: "Chioma Rhodes", pos: "Forward", g: "F", school: "Harbor Tech", league: "Coastal Conference", cls: "Sr", ht: "6-1", ppg: 14.9, rpg: 8.7, apg: 2.0, ts: 55.6, move: ["up", 14] },
    { id: 3, name: "Kemi Larsen", pos: "Center", g: "C", school: "Ridgeway", league: "Plains Ten", cls: "So", ht: "6-4", ppg: 11.2, rpg: 9.9, apg: 1.1, ts: 61.3, move: ["up", 11] },
    { id: 4, name: "Bisi Navarro", pos: "Guard", g: "G", school: "Westbrook", league: "Valley Conference", cls: "Fr", ht: "5-7", ppg: 9.8, rpg: 2.9, apg: 4.4, ts: 52.1, move: ["flat", 2] },
    { id: 5, name: "Nkem Holloway", pos: "Forward", g: "F", school: "Pine Valley", league: "Plains Ten", cls: "Jr", ht: "6-0", ppg: 12.6, rpg: 6.3, apg: 2.7, ts: 54.8, move: ["down", -9] },
    { id: 6, name: "Funmi Castillo", pos: "Guard", g: "G", school: "Bayside", league: "Coastal Conference", cls: "Sr", ht: "5-10", ppg: 15.1, rpg: 3.6, apg: 3.9, ts: 57.0, move: ["flat", 4] },
    { id: 7, name: "Ife Gardner", pos: "Center", g: "C", school: "North Plains", league: "Summit League", cls: "Jr", ht: "6-3", ppg: 10.4, rpg: 10.6, apg: 0.9, ts: 59.4, move: ["up", 12] },
]
const veterans = [
    { id: "v1", name: "Veteran guard", note: "Sample national team guard, 31", g: "G", ppg: 13.0, rpg: 3.5, apg: 5.0 },
    { id: "v2", name: "Veteran forward", note: "Sample national team forward, 30", g: "F", ppg: 12.0, rpg: 8.0, apg: 2.2 },
]
const games = [
    { away: "Ridgeway", home: "Lakeview State", as: 64, hs: 71, state: "Final", tv: "Conference stream", ids: [1, 3] },
    { away: "Bayside", home: "Harbor Tech", as: 45, hs: 48, state: "Q3 · 4:12", live: true, tv: "Regional TV", ids: [2, 6] },
    { away: "North Plains", home: "Pine Valley", state: "7:00 PM", tv: "Check school stream", ids: [7, 5] },
]
const queue = [
    { name: "Tolu Brandt", school: "Eastfield", pos: "Guard", why: "Heritage listed on the team bio", found: "Found Jan 6" },
    { name: "Zainab Ortiz", school: "Coral Bay", pos: "Forward", why: "Name matched a federation list", found: "Found Jan 7" },
]
const ini = (n) => n.split(" ").map(w => w[0]).join("")
const MOVE = { up: ["▲", "var(--green)"], down: ["▼", "var(--red)"], flat: ["▶", "var(--ink-3)"] }

function similarity(v, p) {
    const d = Math.abs(v.ppg - p.ppg) / 20 + Math.abs(v.rpg - p.rpg) / 12 + Math.abs(v.apg - p.apg) / 8
    return Math.max(0, Math.round((1 - d / 1.4) * 100))
}

function SectionHead({ kicker, title, right }) {
    return (
        <div className="gr-sh">
            <div>{kicker && <p className="gr-label">{kicker}</p>}<h2 className="gr-headline">{title}</h2></div>
            {right}
        </div>
    )
}
function Avatar({ name, big }) {
    return <span className={`gr-av${big ? " gr-av--big" : ""}`}>{ini(name)}</span>
}

function Tonight({ open, note }) {
    const by = (id) => players.find(p => p.id === id)
    const trending = players.filter(p => p.move[0] !== "down").sort((a, b) => b.move[1] - a.move[1])
    return (
        <>
            <section className="gr-about">
                <div className="gr-wrap gr-about-in">
                    <p className="gr-label gr-label--green">About Green Room</p>
                    <p>Every player in the pool, every game they play, in one place. <b>Sample program, made up players.</b></p>
                </div>
            </section>
            <section className="gr-wrap gr-sec">
                <SectionHead kicker="Wednesday, January 8" title="Tonight" right={<button className="gr-label gr-link" onClick={note}>Send game day alert</button>} />
                <div className="gr-games">
                    {games.map(g => (
                        <article key={g.home} className="gr-game">
                            <div className="gr-game-top">
                                <span className={`gr-label${g.live ? " gr-live" : ""}`}>{g.state}</span>
                                <span className="gr-small">{g.tv}</span>
                            </div>
                            <div className="gr-score"><span>{g.away}</span><b className="gr-tab">{g.as ?? ""}</b></div>
                            <div className="gr-score"><span>{g.home}</span><b className="gr-tab">{g.hs ?? ""}</b></div>
                            <div className="gr-game-players">
                                {g.ids.map(id => (
                                    <button key={id} className="gr-chipplayer" onClick={() => open(by(id))}><Avatar name={by(id).name} /><span>{by(id).name}</span></button>
                                ))}
                            </div>
                        </article>
                    ))}
                </div>
            </section>
            <section className="gr-wrap gr-sec">
                <SectionHead kicker="This season so far vs last season · per 36" title="Trending" />
                <ul className="gr-trend">
                    {trending.map((p, i) => {
                        const [arrow, color] = MOVE[p.move[0]]
                        return (
                            <li key={p.id}>
                                <button className="gr-trend-card" onClick={() => open(p)}>
                                    <span className={`gr-headline gr-tab gr-rank${i < 3 ? " is-top" : ""}`}>{i + 1}</span>
                                    <Avatar name={p.name} />
                                    <span className="gr-trend-text">
                                        <b>{p.name}</b>
                                        <small>{p.school}</small>
                                        <small className="gr-tab"><span style={{ color }}>{arrow} {p.move[1] > 0 ? "+" : ""}{p.move[1]}%</span> vs last season</small>
                                    </span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
            </section>
        </>
    )
}

function Roster({ open }) {
    const [groups, setGroups] = useState([])
    const [q, setQ] = useState("")
    const rows = players.filter(p => (!groups.length || groups.includes(p.g)) && `${p.name} ${p.school} ${p.league}`.toLowerCase().includes(q.toLowerCase()))
    const toggle = (g) => setGroups(groups.includes(g) ? groups.filter(x => x !== g) : [...groups, g])
    return (
        <section className="gr-wrap gr-sec">
            <SectionHead kicker="Sample program" title="Roster" right={<span className="gr-small">{rows.length} of {players.length} players</span>} />
            <div className="gr-roster">
                <aside className="gr-filters">
                    <label className="gr-label gr-label--soft" htmlFor="gr-q">Search</label>
                    <input id="gr-q" value={q} onChange={e => setQ(e.target.value)} placeholder="Name, school or league" />
                    <p className="gr-label gr-label--soft">Position</p>
                    <div className="gr-chips">
                        {["G", "F", "C"].map(g => <button key={g} aria-pressed={groups.includes(g)} className={`gr-chip gr-label${groups.includes(g) ? " is-on" : ""}`} onClick={() => toggle(g)}>{g}</button>)}
                    </div>
                </aside>
                <ul className="gr-cards">
                    {rows.map(p => (
                        <li key={p.id}>
                            <button className="gr-card" onClick={() => open(p)}>
                                <Avatar name={p.name} />
                                <span className="gr-card-text">
                                    <span className="gr-label gr-label--soft">{p.pos} · {p.cls} · {p.ht}</span>
                                    <span className="gr-headline gr-card-name">{p.name}</span>
                                    <small>{p.school} · {p.league}</small>
                                    <small className="gr-tab gr-card-stats">{p.ppg} PTS · {p.rpg} REB · {p.apg} AST</small>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}

function Player({ p, back, note }) {
    const [arrow, color] = MOVE[p.move[0]]
    return (
        <>
            <section className="gr-hero">
                <div className="gr-wrap">
                    <button className="gr-label gr-hero-back" onClick={back}>← Roster</button>
                    <div className="gr-hero-row">
                        <Avatar name={p.name} big />
                        <div>
                            <p className="gr-label gr-label--green">{p.pos} · {p.cls} · {p.ht}</p>
                            <h1 className="gr-headline gr-hero-name">{p.name}</h1>
                            <p className="gr-hero-sub">{p.school} · {p.league}</p>
                        </div>
                    </div>
                </div>
            </section>
            <section className="gr-wrap gr-sec">
                <div className="gr-stats">
                    {[["Points", p.ppg], ["Rebounds", p.rpg], ["Assists", p.apg], ["True shooting", `${p.ts}%`]].map(([k, v]) => (
                        <div key={k}><p className="gr-label gr-label--soft">{k}</p><p className="gr-headline gr-tab gr-stat">{v}</p></div>
                    ))}
                </div>
            </section>
            <section className="gr-wrap gr-sec gr-two">
                <div>
                    <SectionHead kicker="Scouting" title="The read" />
                    <p className="gr-body">Sample read: plays at her own pace and sees the floor early. Best in the pick and roll. Gets to the line less than she could.</p>
                    <p className="gr-small gr-tab" style={{ marginTop: 12 }}><span style={{ color }}>{arrow} {p.move[1] > 0 ? "+" : ""}{p.move[1]}%</span> vs last season, per 36</p>
                </div>
                <div>
                    <SectionHead kicker="Staff only · graded by coaches" title="Coach reviews" />
                    <textarea className="gr-input" rows={4} placeholder="Your review stays with staff" aria-label="Coach review" />
                    <button className="gr-btn" onClick={note}>Save review</button>
                </div>
            </section>
        </>
    )
}

function Finder({ open }) {
    const [vid, setVid] = useState("v1")
    const v = veterans.find(x => x.id === vid)
    const ranked = useMemo(() => players.filter(p => p.g === v.g || v.g === "F").map(p => ({ ...p, sim: similarity(v, p) })).sort((a, b) => b.sim - a.sim), [v])
    return (
        <section className="gr-wrap gr-sec">
            <SectionHead kicker="Game first · stats second" title="Who takes the role next?" />
            <p className="gr-label gr-label--soft">Pick a veteran</p>
            <div className="gr-chips gr-chips--gap">
                {veterans.map(x => <button key={x.id} className={`gr-chip gr-label${x.id === vid ? " is-on" : ""}`} onClick={() => setVid(x.id)}>{x.name}</button>)}
            </div>
            <p className="gr-small">{v.note} · {v.ppg} PTS · {v.rpg} REB · {v.apg} AST</p>
            <SectionHead title="Prospect matches" />
            <ol className="gr-matches">
                {ranked.map((p, i) => (
                    <li key={p.id}>
                        <button className="gr-match" onClick={() => open(p)}>
                            <span className="gr-headline gr-tab gr-match-rank">{i + 1}</span>
                            <Avatar name={p.name} />
                            <span className="gr-match-text"><b>{p.name}</b><small>{p.school} · {p.pos}</small></span>
                            <span className="gr-meter"><i style={{ width: `${p.sim}%` }} /></span>
                            <span className="gr-headline gr-tab gr-match-score">{p.sim}</span>
                        </button>
                    </li>
                ))}
            </ol>
        </section>
    )
}

function Discovery({ note }) {
    return (
        <section className="gr-wrap gr-sec">
            <SectionHead kicker="New names wait here until staff decide" title="Approvals queue" right={<span className="gr-small">{queue.length} waiting</span>} />
            <ul className="gr-queue">
                {queue.map(c => (
                    <li key={c.name} className="gr-cand">
                        <Avatar name={c.name} />
                        <div className="gr-cand-text"><b>{c.name}</b><small>{c.school} · {c.pos} · {c.found}</small><p>{c.why}</p></div>
                        <div className="gr-acts"><button className="gr-btn" onClick={note}>Approve</button><button className="gr-btn gr-btn--ghost" onClick={note}>Deny</button></div>
                    </li>
                ))}
            </ul>
        </section>
    )
}

const TABS = [["tonight", "Tonight"], ["roster", "Roster"], ["finder", "Replacement Finder"], ["discovery", "Discovery"], ["program", "Program"], ["account", "Account"]]

export default function GreenRoomDemo() {
    const [view, setView] = useState("tonight")
    const [player, setPlayer] = useState(null)
    const [toast, setToast] = useState(false)
    const note = () => { setToast(true); setTimeout(() => setToast(false), 2200) }
    const open = (p) => { setPlayer(p); setView("player"); window.scrollTo(0, 0) }
    const go = (id) => (["tonight", "roster", "finder", "discovery"].includes(id) ? setView(id) : note())
    return (
        <div className="demo-wrap demo-wrap--light">
            <div className="demo-ribbon">
                <Link to="/design/software">Back to Software</Link>
                <span>Green Room demo. Same look as the real app, made up players and stats. Nothing here saves.</span>
            </div>
            <div className="gr">
                <header className="gr-nav">
                    <div className="gr-wrap gr-nav-in">
                        <button className="gr-brand" onClick={() => setView("tonight")} aria-label="Green Room home">
                            <img src="/design/demos/gr-lockup-white.png" alt="Green Room" />
                            <span className="gr-label">Sample program</span>
                        </button>
                        <nav className="gr-tabs">
                            {TABS.map(([id, label]) => {
                                const on = view === id || (id === "roster" && view === "player")
                                return <button key={id} className={`gr-label${on ? " is-on" : ""}`} aria-current={on ? "page" : undefined} onClick={() => go(id)}>{label}</button>
                            })}
                        </nav>
                        <span className="gr-label gr-preview">Demo</span>
                    </div>
                </header>
                {view === "tonight" && <Tonight open={open} note={note} />}
                {view === "roster" && <Roster open={open} />}
                {view === "finder" && <Finder open={open} />}
                {view === "discovery" && <Discovery note={note} />}
                {view === "player" && player && <Player p={player} back={() => setView("roster")} note={note} />}
            </div>
            {toast && <div className="demo-toast" role="status">This is a demo, so nothing changes.</div>}
        </div>
    )
}
