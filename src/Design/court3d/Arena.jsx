import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { woodCanvas, ballCanvas, blobCanvas, loadImage, hasWebGL } from "./Court3D"
import FloatMenu from "../FloatMenu"
import "../../css/design.css"
import "./court3d.css"

// An arena you can turn around. Each seating section is a menu item.
// Everything is drawn in code, apart from Jesse's signature, the HOPE logo and his own photo.

const L = 28.65
const W = 15.24
const HL = L / 2, HW = W / 2
const ROWS = 12, ROW_D = 0.85, ROW_H = 0.45

const SECTIONS = [
    { id: "creative", label: "Creative", to: "/design/creative", c: [-9.4, -(HW + 4)], n: [0, -1], len: 9, ball: [-9.4, -(HW + 1.3)] },
    { id: "home", label: "Home", to: "/design/home", c: [0, -(HW + 4)], n: [0, -1], len: 9, ball: [0, -(HW + 1.3)] },
    { id: "software", label: "Software", to: "/design/software", c: [9.4, -(HW + 4)], n: [0, -1], len: 9, ball: [9.4, -(HW + 1.3)] },
    { id: "hope", label: "The HOPE Project", to: "/design/hope", c: [-(HL + 4.5), 0], n: [-1, 0], len: 20, ball: [-(HL + 1.6), 4.6] },
    { id: "about", label: "About", to: "/design/home#about", c: [HL + 4.5, 0], n: [1, 0], len: 20, ball: [HL + 1.6, -4.6] },
    { id: "contact", label: "Contact", to: "/design/home#contact", c: [0, HW + 4], n: [0, 1], len: 28, ball: [0, HW + 1.3] },
]
const REST = [-3.4, 2.6]
const SEAT = "#2b3442", SEAT_ALT = "#353f50", ON = "#ff5a1f"

function boardCanvas(kind, logo, sig) {
    const c = document.createElement("canvas")
    c.width = 1024; c.height = 192
    const g = c.getContext("2d")
    const orange = kind % 2 === 1
    g.fillStyle = orange ? "#ff5a1f" : "#0d0c0b"
    g.fillRect(0, 0, 1024, 192)
    if (kind === 0 && logo) {
        const h = 130, w = h * logo.width / logo.height
        g.drawImage(logo, 512 - w / 2, 31, w, h)
    } else if (kind === 1 && sig) {
        const h = 160, w = h * sig.width / sig.height
        g.filter = "invert(1)"
        g.drawImage(sig, 512 - w / 2, 16, w, h)
        g.filter = "none"
    } else {
        g.fillStyle = orange ? "#0d0c0b" : "#ffffff"
        g.font = "bold 92px sans-serif"
        g.textAlign = "center"; g.textBaseline = "middle"
        g.fillText(kind === 2 ? "JESSE ADAMU" : "@HOPEPROJECTHQ", 512, 100)
    }
    return c
}

export default function Arena() {
    const mount = useRef(null)
    const labelEls = useRef({})
    const hoverRef = useRef(null)
    const [hover, setHover] = useState(null)
    const [mode, setMode] = useState(() => (hasWebGL() ? "3d" : "still"))
    const [moved, setMoved] = useState(false)
    const [still, setStill] = useState(null)
    useEffect(() => {
        if (mode !== "still") return
        let on = true
        loadImage("/design/signature.png").then(sig => { if (on) setStill(woodCanvas(sig).toDataURL("image/jpeg", 0.85)) })
        return () => { on = false }
    }, [mode])
    const navigate = useNavigate()

    const goTo = (id) => {
        const s = SECTIONS.find(x => x.id === id)
        if (!s) return
        hoverRef.current = id
        setHover(id)
        setTimeout(() => navigate(s.to), 750)
    }

    useEffect(() => {
        if (mode !== "3d") return
        const el = mount.current
        let disposed = false
        const narrow = window.matchMedia("(max-width: 760px)").matches

        let renderer
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
        } catch { setMode("still"); return }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : 1.75))
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.outputColorSpace = THREE.SRGBColorSpace
        el.appendChild(renderer.domElement)

        const scene = new THREE.Scene()
        scene.background = new THREE.Color("#08090b")
        scene.fog = new THREE.Fog("#08090b", 55, 110)
        const pmrem = new THREE.PMREMGenerator(renderer)
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

        const camera = new THREE.PerspectiveCamera(narrow ? 58 : 42, 1, 0.1, 300)
        camera.position.set(narrow ? -16 : -24, narrow ? 20 : 16, narrow ? 30 : 27)

        const controls = new OrbitControls(camera, renderer.domElement)
        controls.target.set(0, 1.5, 0)
        controls.enableDamping = true
        controls.dampingFactor = 0.08
        controls.enablePan = false
        controls.minDistance = 16
        controls.maxDistance = 52
        controls.minPolarAngle = 0.35
        controls.maxPolarAngle = 1.28
        controls.autoRotate = true
        controls.autoRotateSpeed = 0.35
        controls.addEventListener("start", () => { controls.autoRotate = false; setMoved(true) })

        scene.add(new THREE.HemisphereLight("#fff4e6", "#16110c", 0.55))
        for (const [x, z] of [[-11, -5], [11, -5], [-11, 5], [11, 5], [0, 0]]) {
            const sp = new THREE.SpotLight("#fff2de", 90, 70, 0.55, 0.55, 1.3)
            sp.position.set(x, 24, z)
            sp.target.position.set(x * 0.5, 0, z * 0.5)
            scene.add(sp, sp.target)
        }

        // shell of the building
        const shell = new THREE.Mesh(new THREE.BoxGeometry(96, 34, 76), new THREE.MeshStandardMaterial({ color: "#121418", side: THREE.BackSide, roughness: 1 }))
        shell.position.y = 15
        scene.add(shell)
        const concrete = new THREE.MeshStandardMaterial({ color: "#5b5e63", roughness: 0.95 })
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(96, 76), new THREE.MeshStandardMaterial({ color: "#3d4045", roughness: 0.9 }))
        ground.rotation.x = -Math.PI / 2
        ground.position.y = -0.02
        scene.add(ground)

        // court and apron
        const courtTex = new THREE.CanvasTexture(woodCanvas(null))
        courtTex.colorSpace = THREE.SRGBColorSpace
        courtTex.anisotropy = renderer.capabilities.getMaxAnisotropy()
        const court = new THREE.Mesh(
            new THREE.PlaneGeometry(L, W),
            new THREE.MeshPhysicalMaterial({ map: courtTex, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 })
        )
        court.rotation.x = -Math.PI / 2
        court.position.y = 0.06
        scene.add(court)
        const apron = new THREE.Mesh(
            new THREE.BoxGeometry(L + 5, 0.1, W + 4),
            new THREE.MeshPhysicalMaterial({ color: "#c08a4e", roughness: 0.35, clearcoat: 0.8 })
        )
        apron.position.y = 0.0
        scene.add(apron)

        // hoops
        const white = new THREE.MeshStandardMaterial({ color: "#f2f2f2", roughness: 0.4 })
        const dark = new THREE.MeshStandardMaterial({ color: "#16181c", roughness: 0.5, metalness: 0.4 })
        for (const sgn of [-1, 1]) {
            const g = new THREE.Group()
            // rim centre is 1.575 m in from the baseline; the stanchion stands behind the baseline
            const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.6), dark); base.position.set(sgn * 2.95, 0.45, 0)
            const pole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), white); pole.position.set(sgn * 2.6, 2.6, 0)
            const arm = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 0.16), white); arm.position.set(sgn * 1.5, 3.85, 0)
            const board = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 1.8), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.45, roughness: 0.05 }))
            board.position.set(sgn * 0.355, 3.42, 0)
            const frame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.59), new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true }))
            frame.position.set(sgn * 0.33, 3.25, 0)
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), new THREE.MeshStandardMaterial({ color: "#ff5a1f", roughness: 0.4 }))
            rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.05, 0)
            const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.4, 12, 3, true), new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true, transparent: true, opacity: 0.7 }))
            net.position.set(0, 2.84, 0)
            g.add(base, pole, arm, board, frame, rim, net)
            g.position.set(sgn * (HL - 1.575), 0, 0)
            scene.add(g)
        }

        // seating sections
        const seatGeo = new THREE.BoxGeometry(0.5, 0.5, 0.42)
        const sectionMeshes = []
        const anchors = {}
        for (const s of SECTIONS) {
            const n = new THREE.Vector3(s.n[0], 0, s.n[1])
            const t = new THREE.Vector3(-n.z, 0, n.x)
            const c = new THREE.Vector3(s.c[0], 0, s.c[1])
            const perRow = Math.floor(s.len / 0.58)
            const mat = new THREE.MeshStandardMaterial({ color: s.id === "home" ? SEAT_ALT : SEAT, roughness: 0.6 })
            const seats = new THREE.InstancedMesh(seatGeo, mat, perRow * ROWS)
            const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), n.clone().negate())
            let k = 0
            for (let r = 0; r < ROWS; r++) {
                const rowC = c.clone().addScaledVector(n, r * ROW_D + 0.4)
                const y = r * ROW_H + 0.45
                // concrete tier
                const tier = new THREE.Mesh(new THREE.BoxGeometry(s.len + 0.6, y, ROW_D), concrete)
                tier.position.copy(rowC).setY(y / 2)
                tier.rotation.y = Math.atan2(n.x, n.z)
                scene.add(tier)
                for (let i = 0; i < perRow; i++) {
                    const p = rowC.clone().addScaledVector(t, (i - (perRow - 1) / 2) * 0.58).setY(y + 0.25)
                    m.compose(p, q, new THREE.Vector3(1, 1, 1))
                    seats.setMatrixAt(k++, m)
                }
            }
            seats.userData.id = s.id
            scene.add(seats)
            sectionMeshes.push(seats)
            // railing in front
            const rail = new THREE.Mesh(new THREE.BoxGeometry(s.len, 0.9, 0.04), new THREE.MeshPhysicalMaterial({ color: "#cfd6dd", transparent: true, opacity: 0.35, roughness: 0.1 }))
            rail.position.copy(c).addScaledVector(n, -0.2).setY(0.45)
            rail.rotation.y = Math.atan2(n.x, n.z)
            scene.add(rail)
            anchors[s.id] = c.clone().addScaledVector(n, ROWS * ROW_D * 0.55).setY(ROWS * ROW_H * 0.55 + 1.6)
        }

        // courtside boards with his own branding
        const boardMats = []
        Promise.all([loadImage("/design/hope-logo.svg"), loadImage("/design/signature.png")]).then(([logo, sig]) => {
            if (disposed) return
            for (let k = 0; k < 4; k++) {
                const tex = new THREE.CanvasTexture(boardCanvas(k, logo, sig))
                tex.colorSpace = THREE.SRGBColorSpace
                boardMats[k].map = tex
                boardMats[k].needsUpdate = true
            }
            if (sig) {
                courtTex.image = woodCanvas(sig)
                courtTex.needsUpdate = true
            }
        })
        for (let k = 0; k < 4; k++) boardMats.push(new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }))
        const boardGeo = new THREE.BoxGeometry(2.6, 0.62, 0.12)
        const boardSpots = [
            [-9, -(HW + 1.0), 0], [-3, -(HW + 1.0), 0], [3, -(HW + 1.0), 0], [9, -(HW + 1.0), 0],
            [-9, HW + 1.0, Math.PI], [-3, HW + 1.0, Math.PI], [3, HW + 1.0, Math.PI], [9, HW + 1.0, Math.PI],
            [-(HL + 1.4), -5, Math.PI / 2], [-(HL + 1.4), 5, Math.PI / 2], [HL + 1.4, -5, -Math.PI / 2], [HL + 1.4, 5, -Math.PI / 2],
        ]
        boardSpots.forEach(([x, z, ry], i) => {
            const b = new THREE.Mesh(boardGeo, boardMats[i % 4])
            b.position.set(x, 0.36, z)
            b.rotation.y = ry
            scene.add(b)
        })

        // jumbotron with his photo
        const jumbo = new THREE.Group()
        jumbo.position.set(0, 14, 0)
        jumbo.add(new THREE.Mesh(new THREE.BoxGeometry(8.4, 5, 8.4), new THREE.MeshStandardMaterial({ color: "#0b0b0c", roughness: 0.5, metalness: 0.6 })))
        const photo = new THREE.TextureLoader().load("/design/jumbotron.jpg")
        photo.colorSpace = THREE.SRGBColorSpace
        const screenMat = new THREE.MeshBasicMaterial({ map: photo, toneMapped: false })
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2
            const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 4.39), screenMat)
            scr.position.set(Math.sin(a) * 4.22, 0, Math.cos(a) * 4.22)
            scr.rotation.y = a
            jumbo.add(scr)
        }
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 20, 6), dark)
        cable.position.y = 12
        jumbo.add(cable)
        scene.add(jumbo)

        // ball
        const R = 0.6
        const ballTex = new THREE.CanvasTexture(ballCanvas())
        ballTex.colorSpace = THREE.SRGBColorSpace
        const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), new THREE.MeshPhysicalMaterial({ map: ballTex, roughness: 0.75, sheen: 0.4 }))
        scene.add(ball)
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blobCanvas()), transparent: true, depthWrite: false }))
        shadow.rotation.x = -Math.PI / 2
        scene.add(shadow)
        const pos = new THREE.Vector3(REST[0], 0, REST[1])

        // pointing at a section
        const ray = new THREE.Raycaster()
        const ndc = new THREE.Vector2()
        let downAt = null
        const pick = (e) => {
            const r = renderer.domElement.getBoundingClientRect()
            ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
            ray.setFromCamera(ndc, camera)
            const hit = ray.intersectObjects(sectionMeshes, false)[0]
            return hit ? hit.object.userData.id : null
        }
        const onMove = (e) => {
            if (e.pointerType === "touch") return
            const id = pick(e)
            if (id !== hoverRef.current) { hoverRef.current = id; setHover(id) }
            renderer.domElement.style.cursor = id ? "pointer" : "grab"
        }
        const onDown = (e) => { downAt = [e.clientX, e.clientY] }
        const onUp = (e) => {
            if (!downAt) return
            const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1])
            downAt = null
            if (moved > 6) return
            const id = pick(e)
            if (!id) return
            if (e.pointerType === "touch" && hoverRef.current !== id) { hoverRef.current = id; setHover(id); return }
            goTo(id)
        }
        renderer.domElement.addEventListener("pointermove", onMove)
        renderer.domElement.addEventListener("pointerdown", onDown)
        renderer.domElement.addEventListener("pointerup", onUp)

        const fit = () => {
            const w = el.clientWidth, h = el.clientHeight
            renderer.setSize(w, h)
            camera.aspect = w / h
            camera.updateProjectionMatrix()
        }
        fit()
        window.addEventListener("resize", fit)

        const v = new THREE.Vector3()
        const clock = new THREE.Clock()
        let frames = 0, slow = 0, raf
        const onColor = new THREE.Color(ON)
        const tick = () => {
            const dt = Math.min(clock.getDelta(), 0.05)
            const t = clock.elapsedTime
            if (frames < 90) { frames++; if (dt > 0.045) slow++; if (frames === 90 && slow > 45) { setMode("still"); return } }
            controls.update()

            const id = hoverRef.current
            for (const mesh of sectionMeshes) {
                const on = mesh.userData.id === id
                mesh.material.emissive.copy(on ? onColor : new THREE.Color(0x000000))
                mesh.material.emissiveIntensity = on ? 0.55 : 0
            }
            const s = SECTIONS.find(x => x.id === id)
            const goal = new THREE.Vector3(...(s ? [s.ball[0], 0, s.ball[1]] : [REST[0], 0, REST[1]]))
            pos.lerp(goal, 1 - Math.exp(-dt * 4))
            const period = 0.62
            const ph = (t % period) / period
            const hgt = 3 * 4 * ph * (1 - ph)
            const sq = ph < 0.06 || ph > 0.94 ? 0.86 : 1
            ball.position.set(pos.x, 0.06 + R * sq + hgt, pos.z)
            ball.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))
            ball.rotation.x += dt * 2.4
            shadow.position.set(pos.x, 0.08, pos.z)
            const sh = 1 - hgt / 4
            shadow.scale.setScalar(0.6 + sh * 0.6)
            shadow.material.opacity = 0.3 + sh * 0.7
            jumbo.rotation.y += dt * 0.08

            renderer.render(scene, camera)

            const rect = el.getBoundingClientRect()
            for (const sec of SECTIONS) {
                const node = labelEls.current[sec.id]
                if (!node) continue
                v.copy(anchors[sec.id]).project(camera)
                const behind = v.z > 1
                node.style.opacity = behind ? "0" : "1"
                node.style.transform = `translate(${(v.x * 0.5 + 0.5) * rect.width}px, ${(-v.y * 0.5 + 0.5) * rect.height}px) translate(-50%, -50%)`
            }
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)

        return () => {
            disposed = true
            cancelAnimationFrame(raf)
            window.removeEventListener("resize", fit)
            renderer.domElement.removeEventListener("pointermove", onMove)
            renderer.domElement.removeEventListener("pointerdown", onDown)
            renderer.domElement.removeEventListener("pointerup", onUp)
            controls.dispose()
            renderer.dispose()
            pmrem.dispose()
            scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach(mm => { mm.map?.dispose?.(); mm.dispose?.() }) })
            renderer.domElement.remove()
        }
        // goTo only reads refs and stable setters
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode])

    return (
        <main className="ds c3 ar">
            <div ref={mount} className="c3-canvas ar-canvas" />
            {mode === "still" && (
                <div className="c3-still" aria-hidden="true">
                    <div className="c3-still-jumbo"><img src="/design/jumbotron.jpg" alt="" /></div>
                    {still && <img className="c3-still-floor" src={still} alt="" />}
                </div>
            )}
            <nav className={`c3-labels${mode === "still" ? " c3-labels--still" : ""}`} aria-label="Main">
                {SECTIONS.map(s => (
                    <Link
                        key={s.id}
                        to={s.to}
                        ref={n => { labelEls.current[s.id] = n }}
                        className={`c3-label ar-label${hover === s.id ? " is-on" : ""}`}
                        onMouseEnter={() => { hoverRef.current = s.id; setHover(s.id) }}
                        onMouseLeave={() => { hoverRef.current = null; setHover(null) }}
                        onFocus={() => { hoverRef.current = s.id; setHover(s.id) }}
                        onClick={(e) => { e.preventDefault(); goTo(s.id) }}
                    >
                        <span className="ar-sec">Section</span>{s.label}
                    </Link>
                ))}
            </nav>
            {mode === "3d" && !moved && <p className="ar-hint">Drag to look around. Pick a section.</p>}
            <header className="c3-name">
                <h1>Jesse <span>Adamu</span></h1>
                <p>The arena{mode === "still" ? " (still image on this device)" : ""}</p>
            </header>
            <FloatMenu />
        </main>
    )
}
