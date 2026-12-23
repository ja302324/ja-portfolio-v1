import { motion, MotionConfig } from "motion/react"
import "../css/engineering.css"
import { engineeringProjects } from "../data/engineering"

const reveal = {
    hidden: { opacity: 0, y: 24 },
    shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
}

export default function Engineering() {
    return (
        <MotionConfig reducedMotion="user">
            <section id="engineering-section" aria-labelledby="engineering-title">
                <div className="eng-head">
                    <span className="eng-num">02</span>
                    <h2 id="engineering-title">Software I <em>build</em></h2>
                    <p className="eng-intro">
                        I design the interface and build the system behind it: the data model, the access rules, the tests and the deploys.
                    </p>
                </div>

                <ol className="eng-list">
                    {engineeringProjects.map((project, index) => (
                        <motion.li
                            className="eng-project"
                            key={project.id}
                            variants={reveal}
                            initial="hidden"
                            whileInView="shown"
                            viewport={{ once: true, margin: "0px 0px -12% 0px" }}
                        >
                            <div className="eng-project-title">
                                <span className="eng-project-index">{String(index + 1).padStart(2, "0")}</span>
                                <h3>{project.name}</h3>
                                <p className="eng-project-kind">{project.kind}</p>
                            </div>

                            <div className="eng-project-body">
                                <p className="eng-project-summary">{project.summary}</p>

                                <dl className="eng-spec">
                                    <div>
                                        <dt>Role</dt>
                                        <dd>{project.role}</dd>
                                    </div>
                                    <div>
                                        <dt>Stack</dt>
                                        <dd>
                                            <ul className="eng-stack">
                                                {project.stack.map(item => <li key={item}>{item}</li>)}
                                            </ul>
                                        </dd>
                                    </div>
                                    <div>
                                        <dt>Status</dt>
                                        <dd>
                                            <span className={`eng-status${project.status === "Live" ? " eng-status--live" : ""}`}>
                                                {project.status}
                                            </span>
                                        </dd>
                                    </div>
                                </dl>

                                {project.links.length > 0 && (
                                    <div className="eng-links">
                                        {project.links.map(link => (
                                            <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                                                {link.label}
                                                <span aria-hidden="true">↗︎</span>
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.li>
                    ))}
                </ol>

                <div className="eng-foot">
                    <p>HOPE HQ and Green Room are private tools. I'm happy to walk you through either one.</p>
                    <a href="https://github.com/ja302324" target="_blank" rel="noreferrer">
                        More on GitHub <span aria-hidden="true">↗︎</span>
                    </a>
                </div>
            </section>
        </MotionConfig>
    )
}
