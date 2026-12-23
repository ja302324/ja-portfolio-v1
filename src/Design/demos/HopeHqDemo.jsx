import { useState } from "react"
import { Link } from "react-router-dom"
import Icon from "./icons"
import "./demos.css"
import "./hq.css"

// A look-only copy of HOPE HQ, built on HQ's own layout, colours, type and menu.
// Every name, task and message here is made up. It talks to no database or API,
// and nothing you click is saved.

const people = {
    tb: { name: "Tobi Bello", ini: "TB" },
    rk: { name: "Rhea Kanu", ini: "RK" },
    ma: { name: "Moses Ayo", ini: "MA" },
    lo: { name: "Lara Ojo", ini: "LO" },
    me: { name: "Demo User", ini: "DU" },
}

const COLS = [["todo", "To do"], ["doing", "In progress"], ["waiting", "Waiting on others"], ["done", "Done"]]
const tasks = [
    { id: 1, title: "Shortlist venues for the spring seminar", col: "todo", due: "Jan 9", who: ["tb"], urgent: true, project: "Spring seminar" },
    { id: 2, title: "Draft the sponsor one pager", col: "todo", due: "Jan 12", who: ["rk", "me"], project: "Partners" },
    { id: 3, title: "Cut the 30 second recap video", col: "doing", due: "Jan 10", who: ["ma"], urgent: true, project: "Content" },
    { id: 4, title: "Plan three weeks of posts", col: "doing", due: "Jan 15", who: ["lo"], project: "Content" },
    { id: 5, title: "Hear back from the venue on dates", col: "waiting", due: "Jan 11", who: ["tb"], project: "Spring seminar" },
    { id: 6, title: "Book the coaches call", col: "done", done: "Jan 3", who: ["me"], project: "Spring seminar" },
]

const channels = [
    { id: "general", name: "general", msgs: [
        { by: "tb", at: "9:02 AM", text: "Morning all. The venue list is in Documents, three options so far." },
        { by: "rk", at: "9:15 AM", text: "Nice. I'll add the two partner leads from yesterday's call." },
        { by: "me", at: "9:21 AM", text: "Great work. Let's pick one in Thursday's meeting." },
    ] },
    { id: "creative", name: "creative", msgs: [
        { by: "ma", at: "Yesterday", text: "First cut of the recap is up for review." },
        { by: "lo", at: "Yesterday", text: "Love it. Can we get a vertical version for stories?" },
    ] },
    { id: "partners", name: "partners", msgs: [
        { by: "rk", at: "Mon", text: "Two brands asked for the deck. Sending the latest version today." },
    ] },
]
const dms = [["tb", "Tobi Bello"], ["rk", "Rhea Kanu"]]

const STAGES = ["Reached out", "Replied", "In conversation", "Committed", "Declined"]
const contacts = [
    { name: "Harbor Sports Co.", who: "Partnerships lead", stage: "Reached out", last: "Sent Jan 5" },
    { name: "Northwind Apparel", who: "Brand manager", stage: "Reached out", last: "Sent Jan 6" },
    { name: "Sunline Media", who: "Producer", stage: "Replied", last: "Replied Jan 7" },
    { name: "Coastal Hotels", who: "Events team", stage: "In conversation", last: "Call Jan 8" },
    { name: "Atlas Drinks", who: "Marketing", stage: "In conversation", last: "Proposal sent" },
    { name: "City Courts Trust", who: "Director", stage: "Committed", last: "Signed Dec 19" },
]

const meetings = [
    { title: "Weekly team check in", day: "Thu", date: "8", time: "4:00 PM", where: "Home Court", who: ["me", "tb", "rk"] },
    { title: "Creative review", day: "Fri", date: "9", time: "11:00 AM", where: "Home Court", who: ["me", "ma", "lo"] },
    { title: "Partner intro call", day: "Mon", date: "12", time: "2:30 PM", where: "Video link for guests", who: ["rk"] },
]

const projects = [
    { name: "Spring seminar", note: "Venue, teachers and run of show", open: 5, done: 3 },
    { name: "Partners", note: "Sponsor outreach and the deck", open: 4, done: 6 },
    { name: "Content", note: "Recaps, posts and the season calendar", open: 7, done: 11 },
]

const NAV_HOPE = [["home", "Home", "home"], ["tasks", "My tasks", "check"], ["messages", "Messages", "message"]]
const NAV_DEPT = [["projects", "Projects", "folder"], ["meetings", "Meetings", "calendar"], ["contacts", "Contacts & partners", "contact"], ["pipeline", "Pipeline", "columns"], ["emails", "Emails", "mail"], ["documents", "Documents", "file"], ["boards", "Boards", "shapes"]]

function Avatar({ id, size = 36 }) {
    return <span className="hq-av" style={{ width: size, height: size, fontSize: size * 0.36 }} title={people[id].name}>{people[id].ini}</span>
}
function Stack({ ids }) {
    return <span className="hq-stack">{ids.map(i => <Avatar key={i} id={i} size={30} />)}</span>
}
function Head({ eyebrow, title, sub, action }) {
    return (
        <div className="hq-head">
            <div>
                {eyebrow && <p className="hq-eyebrow">{eyebrow}</p>}
                <h1 className="hq-h1">{title}</h1>
                {sub && <p className="hq-sub">{sub}</p>}
            </div>
            {action}
        </div>
    )
}

function Home({ note }) {
    const rows = [
        { icon: "check", title: "Shortlist venues for the spring seminar", sub: "Spring seminar · due Jan 9", tag: "Due tomorrow", warn: true, act: "Open" },
        { icon: "mail", title: "Approve the email to Atlas Drinks", sub: "Written by Rhea Kanu", tag: "Waiting on you", act: "Review" },
        { icon: "contact", title: "Follow up with Sunline Media", sub: "No reply in 6 days", tag: "Partner", act: "Write" },
    ]
    return (
        <div className="hq-stackgap">
            <div className="hq-head">
                <div>
                    <h1 className="hq-h1 hq-h1--big">Good morning, Demo.</h1>
                    <p className="hq-sub">Wednesday, January 8. Here&rsquo;s what needs you.</p>
                </div>
                <button className="hq-btn hq-btn--primary" onClick={note}><Icon name="plus" size={18} /> New task</button>
            </div>
            <section>
                <div className="hq-sechead"><h2>Notices</h2><small>1 new</small></div>
                <article className="hq-card hq-card--accent hq-notice">
                    <span className="hq-tileicon hq-tileicon--soft"><Icon name="bell" /></span>
                    <div><b>Office hours move to Fridays</b><small>From Operations · Jan 7</small><p>Starting next week, drop in questions on Fridays from 2 to 4 PM.</p></div>
                </article>
            </section>
            <section>
                <div className="hq-sechead"><h2>Needs you today</h2><small>3 things</small></div>
                <ul className="hq-needs">
                    {rows.map(r => (
                        <li key={r.title} className="hq-need">
                            <span className="hq-tileicon"><Icon name={r.icon} /></span>
                            <span className="hq-need-text"><b>{r.title}</b><span>{r.sub}</span></span>
                            <span className={`hq-tag${r.warn ? " hq-tag--warn" : ""}`}>{r.tag}</span>
                            <button className="hq-btn" onClick={note}>{r.act}</button>
                        </li>
                    ))}
                </ul>
                <p className="hq-links"><button onClick={note}>All my tasks</button><button onClick={note}>Open the pipeline</button></p>
            </section>
            <section>
                <div className="hq-sechead"><h2>Operations this week</h2></div>
                <div className="hq-tiles">
                    {[["12", "tasks done"], ["3", "meetings"], ["6", "partners in talks"], ["2", "waiting on others"]].map(([n, l]) => (
                        <div key={l} className="hq-tile"><strong>{n}</strong><span>{l}</span></div>
                    ))}
                </div>
            </section>
        </div>
    )
}

function Tasks({ note }) {
    return (
        <>
            <Head eyebrow="Operations" title="My tasks" sub="Everything on your plate, by where it stands." action={<button className="hq-btn hq-btn--primary" onClick={note}><Icon name="plus" size={18} /> New task</button>} />
            <div className="hq-board">
                {COLS.map(([id, label]) => {
                    const list = tasks.filter(t => t.col === id)
                    return (
                        <section key={id} className="hq-col">
                            <h3><span>{label}</span><span>{list.length}</span></h3>
                            <ul>
                                {list.map(t => (
                                    <li key={t.id}>
                                        <button className="hq-task" onClick={note}>
                                            <span className={`hq-task-title${t.col === "done" ? " is-done" : ""}`}>{t.title}</span>
                                            {t.urgent && <span className="hq-chip hq-chip--accent">Urgent</span>}
                                            <span className="hq-task-foot">
                                                <span className="hq-chip hq-chip--accent">{t.project}</span>
                                                <small>{t.done ? `Done ${t.done}` : `Due ${t.due}`}</small>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                            {id === "done" && <p className="hq-note">Done tasks move to the archive after 24 hours.</p>}
                        </section>
                    )
                })}
            </div>
        </>
    )
}

function Messages({ note }) {
    const [ch, setCh] = useState("general")
    const c = channels.find(x => x.id === ch)
    return (
        <div className="hq-msgs">
            <section className="hq-card hq-chs">
                <p className="hq-caps">Channels</p>
                {channels.map(x => <button key={x.id} className={x.id === ch ? "is-on" : ""} onClick={() => setCh(x.id)}># {x.name}</button>)}
                <p className="hq-caps hq-caps--gap">Direct</p>
                {dms.map(([id, name]) => <button key={id} onClick={note}><Avatar id={id} size={24} /> {name}</button>)}
            </section>
            <section className="hq-card hq-thread">
                <h2 className="hq-thread-title"># {c.name}</h2>
                <div className="hq-thread-list">
                    {c.msgs.map((m, i) => (
                        <div key={i} className="hq-msg">
                            <Avatar id={m.by} />
                            <div><p className="hq-msg-by">{people[m.by].name}<span>{m.at}</span></p><p>{m.text}</p></div>
                        </div>
                    ))}
                </div>
                <form className="hq-compose" onSubmit={(e) => { e.preventDefault(); note() }}>
                    <input placeholder={`Message #${c.name}`} aria-label="Message" />
                    <button type="submit" aria-label="Send"><Icon name="send" size={18} /></button>
                </form>
            </section>
        </div>
    )
}

function Meetings({ note }) {
    return (
        <>
            <Head eyebrow="Operations" title="Meetings" sub="Calls happen in Home Court, HQ's own video room. Guests from outside get a video link." action={<button className="hq-btn hq-btn--primary" onClick={note}><Icon name="plus" size={18} /> New meeting</button>} />
            <ul className="hq-needs">
                {meetings.map(m => (
                    <li key={m.title} className="hq-need">
                        <span className="hq-date"><small>{m.day}</small><b>{m.date}</b></span>
                        <span className="hq-need-text"><b>{m.title}</b><span>{m.time} · {m.where}</span></span>
                        <Stack ids={m.who} />
                        <button className="hq-btn hq-btn--primary" onClick={note}><Icon name="video" size={18} /> Join</button>
                    </li>
                ))}
            </ul>
        </>
    )
}

function Pipeline({ note }) {
    return (
        <>
            <Head eyebrow="Operations" title="Pipeline" sub="Every contact by stage, then who to follow up with and when." />
            <div className="hq-pipe">
                {STAGES.map(st => {
                    const list = contacts.filter(c => c.stage === st)
                    return (
                        <section key={st} className="hq-col">
                            <h3 className="hq-caps-row"><span>{st}</span><span>{list.length}</span></h3>
                            <ul>
                                {list.map(c => (
                                    <li key={c.name}>
                                        <button className="hq-task" onClick={note}>
                                            <span className="hq-pipe-row"><span className="hq-av" style={{ width: 30, height: 30, fontSize: 11 }}>{c.name.split(" ").map(w => w[0]).slice(0, 2).join("")}</span><span className="hq-task-title">{c.name}</span></span>
                                            <small className="hq-muted">{c.who}</small>
                                            <small className="hq-muted">{c.last}</small>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )
                })}
            </div>
        </>
    )
}

function Projects({ note }) {
    return (
        <>
            <Head eyebrow="Operations" title="Projects" sub="Each project keeps its tasks, files and people together." action={<button className="hq-btn hq-btn--primary" onClick={note}><Icon name="plus" size={18} /> New project</button>} />
            <div className="hq-projects">
                {projects.map(p => (
                    <button key={p.name} className="hq-card hq-project" onClick={note}>
                        <span className="hq-tileicon hq-tileicon--soft"><Icon name="folder" /></span>
                        <b>{p.name}</b>
                        <span className="hq-muted">{p.note}</span>
                        <span className="hq-bar"><i style={{ width: `${Math.round((p.done / (p.open + p.done)) * 100)}%` }} /></span>
                        <small className="hq-muted">{p.done} done · {p.open} open</small>
                    </button>
                ))}
            </div>
        </>
    )
}

const VIEWS = { home: Home, tasks: Tasks, messages: Messages, meetings: Meetings, pipeline: Pipeline, projects: Projects }

export default function HopeHqDemo() {
    const [view, setView] = useState("home")
    const [toast, setToast] = useState(false)
    const note = () => { setToast(true); setTimeout(() => setToast(false), 2200) }
    const go = (id) => (VIEWS[id] ? setView(id) : note())
    const View = VIEWS[view]
    const item = ([id, label, icon]) => (
        <button key={id} className={`hq-nav${view === id ? " is-on" : ""}`} onClick={() => go(id)} aria-current={view === id ? "page" : undefined}>
            <Icon name={icon} />
            <span>{label}</span>
            {id === "tasks" && <b className="hq-count">4</b>}
            {id === "messages" && <i className="hq-dot" />}
        </button>
    )
    return (
        <div className="demo-wrap">
            <div className="demo-ribbon">
                <Link to="/design/software">Back to Software</Link>
                <span>HOPE HQ demo. Same look as the real app, made up names and data. Nothing here saves.</span>
            </div>
            <div className="hq">
                <nav className="hq-side" aria-label="Demo menu">
                    <div className="hq-side-in">
                        <button className="hq-brand" onClick={() => setView("home")}>
                            <img src="/design/demos/hq-icon.png" alt="" width="36" height="36" />
                            <b>HOPE HQ</b>
                        </button>
                        <div>
                            <p className="hq-grouptitle">HOPE</p>
                            {NAV_HOPE.map(item)}
                        </div>
                        <div>
                            <p className="hq-grouptitle">Department</p>
                            <button className="hq-dept" onClick={note}>
                                <span><small>You&rsquo;re in</small><b>Operations</b></span>
                                <Icon name="updown" size={18} />
                            </button>
                            <div className="hq-deptitems">{NAV_DEPT.map(item)}</div>
                        </div>
                    </div>
                    <button className="hq-me" onClick={note}><Avatar id="me" size={36} /><span><b>Demo User</b><small>Your profile</small></span></button>
                </nav>
                <div className="hq-content">
                    <header className="hq-top">
                        <label className="hq-search"><Icon name="search" size={18} /><input placeholder="Search HQ" aria-label="Search HQ" onFocus={note} /></label>
                    </header>
                    <main className="hq-main"><View note={note} /></main>
                </div>
                <nav className="hq-bottom" aria-label="Demo menu on phones">
                    {[["home", "Home", "home"], ["projects", "Projects", "folder"], ["pipeline", "Pipeline", "columns"], ["messages", "Messages", "message"], ["more", "More", "users"]].map(([id, label, icon]) => (
                        <button key={id} className={view === id ? "is-on" : ""} onClick={() => go(id)}><Icon name={icon} /><span>{label}</span></button>
                    ))}
                </nav>
            </div>
            {toast && <div className="demo-toast" role="status">This is a demo, so nothing changes.</div>}
        </div>
    )
}
