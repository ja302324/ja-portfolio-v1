import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import "./demos.css"

// A look-only copy of Green Room. Every player, school and stat here is made up.
// It talks to no database or API, and nothing you click is saved.

const players = [
    { id: 1, name: "Ada Mbeki", pos: "G", school: "Lakeview State", yr: "Jr", ht: "5-9", ppg: 17.4, rpg: 4.1, apg: 5.6, ts: 58.2, form: "up" },
    { id: 2, name: "Chioma Rhodes", pos: "F", school: "Harbor Tech", yr: "Sr", ht: "6-1", ppg: 14.9, rpg: 8.7, apg: 2.0, ts: 55.6, form: "up" },
    { id: 3, name: "Kemi Larsen", pos: "C", school: "Ridgeway", yr: "So", ht: "6-4", ppg: 11.2, rpg: 9.9, apg: 1.1, ts: 61.3, form: "flat" },
    { id: 4, name: "Bisi Navarro", pos: "G", school: "Westbrook", yr: "Fr", ht: "5-7", ppg: 9.8, rpg: 2.9, apg: 4.4, ts: 52.1, form: "up" },
    { id: 5, name: "Nkem Holloway", pos: "F", school: "Pine Valley", yr: "Jr", ht: "6-0", ppg: 12.6, rpg: 6.3, apg: 2.7, ts: 54.8, form: "down" },
    { id: 6, name: "Funmi Castillo", pos: "G", school: "Bayside", yr: "Sr", ht: "5-10", ppg: 15.1, rpg: 3.6, apg: 3.9, ts: 57.0, form: "flat" },
    { id: 7, name: "Ife Gardner", pos: "C", school: "North Plains", yr: "Jr", ht: "6-3", ppg: 10.4, rpg: 10.6, apg: 0.9, ts: 59.4, form: "up" },
]
const veterans = [
    { id: "v1", name: "Veteran guard (sample)", pos: "G", ppg: 13.0, rpg: 3.5, apg: 5.0 },
    { id: "v2", name: "Veteran forward (sample)", pos: "F", ppg: 12.0, rpg: 8.0, apg: 2.2 },
]
const games = [
    { home: "Lakeview State", away: "Ridgeway", hs: 71, as: 64, state: "Final", who: "Ada Mbeki, 22 pts" },
    { home: "Harbor Tech", away: "Bayside", hs: 48, as: 45, state: "Q3 4:12", who: "Chioma Rhodes, 14 and 9" },
    { home: "Pine Valley", away: "North Plains", hs: 0, as: 0, state: "7:00 PM", who: "Ife Gardner tonight" },
]
const queue = [
    { name: "Tolu Brandt", school: "Eastfield", why: "Nigerian heritage listed on team bio", pos: "G" },
    { name: "Zainab Ortiz", school: "Coral Bay", why: "Name match on a federation list", pos: "F" },
]

function similarity(v, p) {
    const d = Math.abs(v.ppg - p.ppg) / 20 + Math.abs(v.rpg - p.rpg) / 12 + Math.abs(v.apg - p.apg) / 8
    return Math.max(0, Math.round((1 - d / 1.4) * 100))
}

function Tonight({ open, onNote }) {
    return (
        <div className="gr-page">
            <div className="gr-strip">
                {games.map(g => (
                    <div key={g.home} className="gr-game">
                        <span className="gr-state">{g.state}</span>
                        <span>{g.away} <b>{g.as}</b></span>
                        <span>{g.home} <b>{g.hs}</b></span>
                        <em>{g.who}</em>
                    </div>
                ))}
            </div>
            <div className="gr-hero">
                <p className="gr-eyebrow">Tonight</p>
                <h1>Three of your pool play tonight.</h1>
                <p>Sample AI briefing: Ada Mbeki is on a five game run of 20 points. Ife Gardner leads the pool in rebounds.</p>
            </div>
            <h3 className="gr-h3">Spotlight</h3>
            <div className="gr-spot">
                {players.filter(p => p.form === "up").map(p => (
                    <button key={p.id} className="gr-spot-card" onClick={() => open(p)}>
                        <span className="gr-init">{p.name.split(" ").map(w => w[0]).join("")}</span>
                        <strong>{p.name}</strong>
                        <span>{p.school} · {p.pos}</span>
                        <em>{p.ppg} ppg</em>
                    </button>
                ))}
            </div>
            <button className="gr-btn" onClick={onNote}>Send game day alert</button>
        </div>
    )
}

function Roster({ open }) {
    const [pos, setPos] = useState("All")
    const [q, setQ] = useState("")
    const rows = players.filter(p => (pos === "All" || p.pos === pos) && p.name.toLowerCase().includes(q.toLowerCase()))
    return (
        <div className="gr-page">
            <h1 className="gr-h1">Roster</h1>
            <div className="gr-filters">
                {["All", "G", "F", "C"].map(p => <button key={p} className={p === pos ? "is-on" : ""} onClick={() => setPos(p)}>{p === "All" ? "All" : p}</button>)}
                <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search players" aria-label="Search players" />
            </div>
            <table className="gr-table">
                <thead><tr><th>Player</th><th>Pos</th><th>School</th><th>Yr</th><th>PPG</th><th>RPG</th><th>TS%</th></tr></thead>
                <tbody>
                    {rows.map(p => (
                        <tr key={p.id} onClick={() => open(p)}>
                            <td><strong>{p.name}</strong></td><td>{p.pos}</td><td>{p.school}</td><td>{p.yr}</td><td>{p.ppg}</td><td>{p.rpg}</td><td>{p.ts}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

function Profile({ p, back, onNote }) {
    return (
        <div className="gr-page">
            <button className="gr-link" onClick={back}>Back to roster</button>
            <div className="gr-prof">
                <span className="gr-init gr-init--big">{p.name.split(" ").map(w => w[0]).join("")}</span>
                <div><h1 className="gr-h1">{p.name}</h1><p>{p.school} · {p.pos} · {p.ht} · {p.yr}</p></div>
            </div>
            <div className="gr-stats">
                {[["PPG", p.ppg], ["RPG", p.rpg], ["APG", p.apg], ["TS%", p.ts]].map(([k, v]) => <div key={k}><strong>{v}</strong><span>{k}</span></div>)}
            </div>
            <div className="gr-two">
                <div className="gr-box"><h4>AI scouting (sample)</h4><p>Reads the floor early and plays at her own pace. Best in the pick and roll. Free throw rate can grow.</p></div>
                <div className="gr-box"><h4>Coach notes</h4><textarea placeholder="Notes are private to you unless shared with staff" aria-label="Coach note" /><button className="gr-btn" onClick={onNote}>Save note</button></div>
            </div>
        </div>
    )
}

function Compare({ open }) {
    const [vid, setVid] = useState("v1")
    const v = veterans.find(x => x.id === vid)
    const ranked = useMemo(() => players.filter(p => p.pos === v.pos || v.pos === "F").map(p => ({ ...p, sim: similarity(v, p) })).sort((a, b) => b.sim - a.sim), [v])
    return (
        <div className="gr-page">
            <h1 className="gr-h1">Replacement finder</h1>
            <div className="gr-filters">
                {veterans.map(x => <button key={x.id} className={x.id === vid ? "is-on" : ""} onClick={() => setVid(x.id)}>{x.name}</button>)}
            </div>
            <div className="gr-list">
                {ranked.map(p => (
                    <button key={p.id} className="gr-cmp" onClick={() => open(p)}>
                        <strong>{p.name}</strong><span>{p.school}</span>
                        <span className="gr-bar"><i style={{ width: `${p.sim}%` }} /></span>
                        <b>{p.sim}%</b>
                    </button>
                ))}
            </div>
        </div>
    )
}

function Discovery({ onNote }) {
    return (
        <div className="gr-page">
            <h1 className="gr-h1">Discovery queue</h1>
            <p className="gr-sub">New candidates wait here until a staff member approves them.</p>
            <div className="gr-list">
                {queue.map(c => (
                    <div key={c.name} className="gr-cand">
                        <div><strong>{c.name}</strong><span>{c.school} · {c.pos}</span><em>{c.why}</em></div>
                        <div className="gr-acts"><button className="gr-btn" onClick={onNote}>Approve</button><button className="gr-btn gr-btn--ghost" onClick={onNote}>Deny</button></div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default function GreenRoomDemo() {
    const [view, setView] = useState("tonight")
    const [player, setPlayer] = useState(null)
    const [note, setNote] = useState(false)
    const onNote = () => { setNote(true); setTimeout(() => setNote(false), 2200) }
    const open = (p) => { setPlayer(p); setView("profile") }
    const tabs = [["tonight", "Tonight"], ["roster", "Roster"], ["compare", "Compare"], ["discovery", "Discovery"]]
    return (
        <div className="demo-wrap demo-wrap--light">
            <div className="demo-ribbon">
                <Link to="/design/software">Back to Software</Link>
                <span>Green Room demo. Made up players and stats. Nothing here saves.</span>
            </div>
            <div className="gr">
                <header className="gr-nav">
                    <span className="gr-logo">Green Room</span>
                    <nav>{tabs.map(([id, label]) => <button key={id} className={view === id ? "is-on" : ""} onClick={() => setView(id)}>{label}</button>)}</nav>
                    <span className="gr-prog">Demo program</span>
                </header>
                {view === "tonight" && <Tonight open={open} onNote={onNote} />}
                {view === "roster" && <Roster open={open} />}
                {view === "compare" && <Compare open={open} />}
                {view === "discovery" && <Discovery onNote={onNote} />}
                {view === "profile" && player && <Profile p={player} back={() => setView("roster")} onNote={onNote} />}
            </div>
            {note && <div className="demo-toast" role="status">This is a demo, so nothing changes.</div>}
        </div>
    )
}
