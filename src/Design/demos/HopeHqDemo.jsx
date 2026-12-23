import { useState } from "react"
import { Link } from "react-router-dom"
import "./demos.css"

// A look-only copy of HOPE HQ. Every name, task and message here is made up.
// It talks to no database or API, and nothing you click is saved.

const people = {
    tb: { name: "Tobi Bello", role: "Operations" },
    rk: { name: "Rhea Kanu", role: "Partnerships" },
    ma: { name: "Moses Ayo", role: "Creative" },
    lo: { name: "Lara Ojo", role: "Social" },
    me: { name: "You", role: "Founder" },
}

const tasks = [
    { id: 1, title: "Shortlist venues for the spring seminar", col: "This week", due: "Jan 9", who: ["tb"], pri: 1, project: "Spring seminar" },
    { id: 2, title: "Draft the sponsor one pager", col: "This week", due: "Jan 12", who: ["rk", "me"], pri: 1, project: "Partners" },
    { id: 3, title: "Cut the 30 second recap video", col: "In progress", due: "Jan 10", who: ["ma"], pri: 2, project: "Content" },
    { id: 4, title: "Plan three weeks of posts", col: "In progress", due: "Jan 15", who: ["lo"], pri: 2, project: "Content" },
    { id: 5, title: "Send welcome pack to new volunteers", col: "Later", due: "Jan 20", who: ["tb"], pri: 3, project: "People" },
    { id: 6, title: "Book the coaches call", col: "Done", due: "Jan 3", who: ["me"], pri: 2, project: "Spring seminar" },
]
const cols = ["This week", "In progress", "Later", "Done"]

const channels = {
    general: [
        { by: "tb", at: "9:02 AM", text: "Morning all. Venue list is in Documents, three options so far." },
        { by: "rk", at: "9:15 AM", text: "Nice. I'll add the two partner leads from yesterday's call." },
        { by: "me", at: "9:21 AM", text: "Great work. Let's pick one on Thursday's meeting." },
    ],
    creative: [
        { by: "ma", at: "Yesterday", text: "First cut of the recap is up for review." },
        { by: "lo", at: "Yesterday", text: "Love it. Can we get a 9:16 version for stories?" },
    ],
    partners: [
        { by: "rk", at: "Mon", text: "Two brands asked for the deck. Sending the latest version." },
    ],
}

const pipeline = {
    Lead: ["Harbor Sports Co.", "Northwind Apparel"],
    Talking: ["Sunline Media", "Coastal Hotels"],
    Proposal: ["Atlas Drinks"],
    Signed: ["City Courts Trust"],
}

const meetings = [
    { title: "Weekly team check in", when: "Thu, 4:00 PM", where: "Home Court", who: ["me", "tb", "rk"] },
    { title: "Creative review", when: "Fri, 11:00 AM", where: "Home Court", who: ["me", "ma", "lo"] },
    { title: "Partner intro call", when: "Mon, 2:30 PM", where: "Outside guest link", who: ["rk"] },
]

const nav = [
    { group: "HOPE", items: [["home", "Home"], ["tasks", "My tasks"], ["messages", "Messages"]] },
    { group: "Department", items: [["meetings", "Meetings"], ["pipeline", "Pipeline"]] },
]

function Avatar({ id }) {
    const p = people[id]
    return <span className="hq-av" title={p.name}>{p.name.split(" ").map(w => w[0]).join("")}</span>
}

function Home({ onNote }) {
    const mine = tasks.filter(t => t.who.includes("me") && t.col !== "Done")
    return (
        <div className="hq-page">
            <h1 className="hq-h1">Good morning.</h1>
            <p className="hq-sub">Here is what needs you today.</p>
            <div className="hq-cards">
                <div className="hq-card">
                    <h3>Your tasks</h3>
                    {mine.map(t => (
                        <button key={t.id} className="hq-row" onClick={onNote}>
                            <span className={`hq-pri hq-pri--${t.pri}`} />
                            <span>{t.title}</span>
                            <em>{t.due}</em>
                        </button>
                    ))}
                </div>
                <div className="hq-card">
                    <h3>Waiting for your approval</h3>
                    <button className="hq-row" onClick={onNote}><span className="hq-dot" /><span>Email to Atlas Drinks</span><em>Rhea</em></button>
                    <button className="hq-row" onClick={onNote}><span className="hq-dot" /><span>Post: volunteer call out</span><em>Lara</em></button>
                </div>
                <div className="hq-card hq-card--wide">
                    <h3>This week</h3>
                    <div className="hq-stats">
                        <div><strong>12</strong><span>tasks done</span></div>
                        <div><strong>3</strong><span>meetings</span></div>
                        <div><strong>6</strong><span>partners in talks</span></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function Tasks({ onNote }) {
    return (
        <div className="hq-page">
            <h1 className="hq-h1">Tasks</h1>
            <div className="hq-board">
                {cols.map(c => (
                    <div key={c} className="hq-col">
                        <h4>{c} <span>{tasks.filter(t => t.col === c).length}</span></h4>
                        {tasks.filter(t => t.col === c).map(t => (
                            <button key={t.id} className="hq-task" onClick={onNote}>
                                <span className="hq-tag">{t.project}</span>
                                <strong>{t.title}</strong>
                                <span className="hq-task-foot">
                                    <span className="hq-avs">{t.who.map(w => <Avatar key={w} id={w} />)}</span>
                                    <em>{t.due}</em>
                                </span>
                            </button>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    )
}

function Messages({ onNote }) {
    const [ch, setCh] = useState("general")
    return (
        <div className="hq-page hq-page--msgs">
            <aside className="hq-chs">
                <h4>Channels</h4>
                {Object.keys(channels).map(c => (
                    <button key={c} className={c === ch ? "is-on" : ""} onClick={() => setCh(c)}># {c}</button>
                ))}
            </aside>
            <section className="hq-thread">
                <h2># {ch}</h2>
                <div className="hq-msgs">
                    {channels[ch].map((m, i) => (
                        <div key={i} className="hq-msg">
                            <Avatar id={m.by} />
                            <div><p className="hq-msg-by">{people[m.by].name} <em>{m.at}</em></p><p>{m.text}</p></div>
                        </div>
                    ))}
                </div>
                <form className="hq-compose" onSubmit={(e) => { e.preventDefault(); onNote() }}>
                    <input placeholder={`Message #${ch}`} aria-label="Message" />
                    <button type="submit">Send</button>
                </form>
            </section>
        </div>
    )
}

function Meetings({ onNote }) {
    return (
        <div className="hq-page">
            <h1 className="hq-h1">Meetings</h1>
            <div className="hq-list">
                {meetings.map(m => (
                    <div key={m.title} className="hq-meet">
                        <div><strong>{m.title}</strong><span>{m.when} · {m.where}</span></div>
                        <span className="hq-avs">{m.who.map(w => <Avatar key={w} id={w} />)}</span>
                        <button className="hq-btn" onClick={onNote}>Join</button>
                    </div>
                ))}
            </div>
        </div>
    )
}

function Pipeline({ onNote }) {
    return (
        <div className="hq-page">
            <h1 className="hq-h1">Partner pipeline</h1>
            <div className="hq-board">
                {Object.entries(pipeline).map(([stage, items]) => (
                    <div key={stage} className="hq-col">
                        <h4>{stage} <span>{items.length}</span></h4>
                        {items.map(name => (
                            <button key={name} className="hq-task" onClick={onNote}><strong>{name}</strong><span className="hq-tag">Sample partner</span></button>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    )
}

const views = { home: Home, tasks: Tasks, messages: Messages, meetings: Meetings, pipeline: Pipeline }

export default function HopeHqDemo() {
    const [view, setView] = useState("home")
    const [note, setNote] = useState(false)
    const onNote = () => { setNote(true); setTimeout(() => setNote(false), 2200) }
    const View = views[view]
    return (
        <div className="demo-wrap">
            <div className="demo-ribbon">
                <Link to="/design/software">Back to Software</Link>
                <span>HOPE HQ demo. Made up names and data. Nothing here saves.</span>
            </div>
            <div className="hq">
                <aside className="hq-side">
                    <div className="hq-logo"><img src="/design/hope-logo.svg" alt="" /> <span>HQ</span></div>
                    {nav.map(g => (
                        <div key={g.group} className="hq-group">
                            <p>{g.group}</p>
                            {g.items.map(([id, label]) => (
                                <button key={id} className={view === id ? "is-on" : ""} onClick={() => setView(id)}>{label}</button>
                            ))}
                        </div>
                    ))}
                    <div className="hq-me"><Avatar id="me" /><span>Demo user</span></div>
                </aside>
                <main className="hq-main"><View onNote={onNote} /></main>
            </div>
            {note && <div className="demo-toast" role="status">This is a demo, so nothing changes.</div>}
        </div>
    )
}
