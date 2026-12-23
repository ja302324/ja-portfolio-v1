import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { menu } from "../data"
import FloatMenu from "../FloatMenu"
import "../../css/design.css"
import "./court3d.css"

// Concepts for the entry court in real 3D. Everything here is drawn in code,
// apart from Jesse's own signature and his own photo on the jumbotron.

const L = 28.65 // court length in metres
const W = 15.24 // court width

// Spots on the floor, in court metres: x along the length, z across.
const SPOTS = {
    home: [0, -4.4],
    creative: [-9.6, 0],
    software: [-5.2, -5.4],
    hope: [9.6, 0],
    about: [5.2, -5.4],
    contact: [5.2, 5.2],
    rest: [-3.2, 3.4],
}

export function woodCanvas(sig, opts = {}) {
    const CL = opts.courtLength || L, CW = opts.courtWidth || W
    const w = opts.width || 2048, h = Math.round(w * CW / CL)
    const c = document.createElement("canvas")
    c.width = w; c.height = h
    const g = c.getContext("2d")
    const s = w / CL
    // maple planks
    g.fillStyle = "#d7ae74"; g.fillRect(0, 0, w, h)
    const plank = Math.max(8, Math.round(s * 0.18))
    for (let y = 0, row = 0; y < h; y += plank, row++) {
        let x = -((row * 137) % 400)
        while (x < w) {
            const len = 260 + ((row * 53 + x) % 220)
            const tone = 200 + ((row * 31 + Math.abs(x)) % 30)
            g.fillStyle = `rgb(${tone}, ${Math.round(tone * 0.78)}, ${Math.round(tone * 0.52)})`
            g.fillRect(x, y, len - 2, plank - 1)
            if (opts.grain) {
                // fine grain running along each plank
                g.lineWidth = 1
                for (let k = 0; k < 6; k++) {
                    const d = 20 + ((row * 7 + k * 13 + Math.abs(x)) % 40)
                    g.strokeStyle = `rgba(${110 + d}, ${70 + d}, ${35 + d / 2}, ${0.1 + (k % 3) * 0.05})`
                    const yy = y + 1 + ((k * 5 + row) % Math.max(2, plank - 3))
                    const amp = 0.6 + (k % 2)
                    const ph = (row * 1.7 + k) % 6.28
                    g.beginPath()
                    g.moveTo(x, yy)
                    for (let t = 0; t <= len - 4; t += 16) g.lineTo(x + t, yy + Math.sin(t / 37 + ph) * amp)
                    g.stroke()
                }
                if ((row + Math.abs(x)) % 9 === 0) {
                    g.fillStyle = "rgba(120, 72, 30, 0.18)"
                    g.beginPath(); g.ellipse(x + len * 0.4, y + plank / 2, 9, plank * 0.28, 0, 0, Math.PI * 2); g.fill()
                }
            }
            x += len
        }
    }
    g.globalAlpha = 0.08
    for (let i = 0; i < 1400; i++) {
        g.fillStyle = i % 2 ? "#6b4220" : "#fff3dc"
        g.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 120, 1)
    }
    g.globalAlpha = 1

    const X = m => m * s
    g.lineWidth = Math.max(3, s * 0.05)
    g.strokeStyle = "#fbf7ee"
    const green = "#0f5a3a"
    // paint
    for (const side of [0, 1]) {
        const x0 = side ? w : 0
        const dir = side ? -1 : 1
        g.fillStyle = green
        g.fillRect(side ? x0 - X(5.8) : x0, h / 2 - X(2.45), X(5.8), X(4.9))
        g.strokeRect(side ? x0 - X(5.8) : x0, h / 2 - X(2.45), X(5.8), X(4.9))
        g.beginPath(); g.arc(x0 + dir * X(5.8), h / 2, X(1.8), 0, Math.PI * 2); g.stroke()
        // three point line: corners 6.6 m from the middle, arc 6.75 m from the basket
        const bx = x0 + dir * X(1.575)
        const th = Math.atan2(6.6, 1.415)
        const cx = bx + dir * X(1.415)
        g.beginPath(); g.moveTo(x0, h / 2 - X(6.6)); g.lineTo(cx, h / 2 - X(6.6)); g.stroke()
        g.beginPath(); g.moveTo(x0, h / 2 + X(6.6)); g.lineTo(cx, h / 2 + X(6.6)); g.stroke()
        g.beginPath()
        if (side) g.arc(bx, h / 2, X(6.75), Math.PI - th, Math.PI + th)
        else g.arc(bx, h / 2, X(6.75), -th, th)
        g.stroke()
        // rim
        g.strokeStyle = "#ff5a1f"; g.beginPath(); g.arc(bx, h / 2, X(0.23), 0, Math.PI * 2); g.stroke(); g.strokeStyle = "#fbf7ee"
    }
    // boundary, half court, centre circle
    g.lineWidth = Math.max(4, s * 0.07)
    g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth)
    g.lineWidth = Math.max(3, s * 0.05)
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke()
    g.fillStyle = green
    g.beginPath(); g.arc(w / 2, h / 2, X(1.8), 0, Math.PI * 2); g.fill(); g.stroke()
    if (sig) {
        const sw = X(5.2), sh = sw * sig.height / sig.width
        g.drawImage(sig, w / 2 - sw / 2, h / 2 - sh / 2, sw, sh)
    }
    return c
}

export function ballCanvas() {
    const c = document.createElement("canvas")
    c.width = 1024; c.height = 512
    const g = c.getContext("2d")
    g.fillStyle = "#d9681e"; g.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 26000; i++) {
        g.fillStyle = Math.random() > 0.5 ? "rgba(120,45,8,0.25)" : "rgba(255,190,140,0.18)"
        g.fillRect(Math.random() * 1024, Math.random() * 512, 2, 2)
    }
    g.strokeStyle = "#1b0d05"; g.lineWidth = 9
    for (const x of [0, 256, 512, 768]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke() }
    g.beginPath(); g.moveTo(0, 256); g.lineTo(1024, 256); g.stroke()
    return c
}

export function blobCanvas() {
    const c = document.createElement("canvas")
    c.width = c.height = 128
    const g = c.getContext("2d")
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grd.addColorStop(0, "rgba(20,10,4,0.7)"); grd.addColorStop(1, "rgba(20,10,4,0)")
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128)
    return c
}

export function loadImage(src) {
    return new Promise((res) => {
        const i = new Image()
        i.onload = () => res(i)
        i.onerror = () => res(null)
        i.src = src
    })
}

export function hasWebGL() {
    try {
        const c = document.createElement("canvas")
        return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")))
    } catch { return false }
}

function Still({ gym }) {
    const [src, setSrc] = useState(null)
    useEffect(() => {
        let on = true
        loadImage("/design/signature.png").then(sig => { if (on) setSrc(woodCanvas(sig).toDataURL("image/jpeg", 0.85)) })
        return () => { on = false }
    }, [])
    return (
        <div className="c3-still" aria-hidden="true">
            {gym && <div className="c3-still-jumbo"><img src="/design/jumbotron.jpg" alt="" /></div>}
            {src && <img className="c3-still-floor" src={src} alt="" />}
        </div>
    )
}

export default function Court3D({ variant = "floor" }) {
    const gym = variant === "gym"
    const mount = useRef(null)
    const labels = useRef({})
    const target = useRef("rest")
    const [mode, setMode] = useState(() => (hasWebGL() ? "3d" : "still"))
    const [hover, setHover] = useState(null)
    const navigate = useNavigate()

    useEffect(() => {
        if (mode !== "3d") return
        const el = mount.current
        let disposed = false
        const narrow = window.matchMedia("(max-width: 760px)").matches
        // On phones the court turns so its length runs away from you.
        const toWorld = ([x, z]) => (narrow ? new THREE.Vector3(z, 0, -x) : new THREE.Vector3(x, 0, z))

        let renderer
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
        } catch {
            setMode("still")
            return
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : 1.75))
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.outputColorSpace = THREE.SRGBColorSpace
        el.appendChild(renderer.domElement)

        const scene = new THREE.Scene()
        scene.background = new THREE.Color(gym ? "#07080a" : "#0d0c0b")
        scene.fog = new THREE.Fog(scene.background, gym ? 40 : 30, gym ? 90 : 70)
        const pmrem = new THREE.PMREMGenerator(renderer)
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

        const camera = new THREE.PerspectiveCamera(narrow ? 46 : 38, 1, 0.1, 200)
        scene.add(new THREE.HemisphereLight("#fff6e8", "#1a120a", gym ? 0.6 : 0.9))
        const key = new THREE.DirectionalLight("#ffffff", 1.6)
        key.position.set(-8, 20, 10)
        scene.add(key)

        // Court
        const courtTex = new THREE.CanvasTexture(woodCanvas(null))
        courtTex.colorSpace = THREE.SRGBColorSpace
        courtTex.anisotropy = renderer.capabilities.getMaxAnisotropy()
        loadImage("/design/signature.png").then(sig => {
            if (disposed || !sig) return
            courtTex.image = woodCanvas(sig)
            courtTex.needsUpdate = true
        })
        const court = new THREE.Mesh(
            new THREE.PlaneGeometry(L, W),
            new THREE.MeshPhysicalMaterial({ map: courtTex, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9 })
        )
        court.rotation.x = -Math.PI / 2
        if (narrow) court.rotation.z = Math.PI / 2
        scene.add(court)
        // apron around the court, so it reads as a raised floor
        const apron = new THREE.Mesh(
            new THREE.BoxGeometry(L + 3, 0.5, W + 3),
            new THREE.MeshPhysicalMaterial({ color: "#3a2210", roughness: 0.4, clearcoat: 0.6 })
        )
        apron.position.y = -0.26
        if (narrow) apron.rotation.y = Math.PI / 2
        scene.add(apron)

        if (gym) {
            const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.9 }))
            floor.rotation.x = -Math.PI / 2
            floor.position.y = -0.52
            scene.add(floor)
            // stands: stepped tiers on all four sides
            const seat = new THREE.MeshStandardMaterial({ color: "#1d1f24", roughness: 0.8 })
            const seatAlt = new THREE.MeshStandardMaterial({ color: "#2a1a12", roughness: 0.8 })
            const len = narrow ? W : L, wid = narrow ? L : W
            for (let t = 0; t < 9; t++) {
                const d = 3.2 + t * 1.25, y = t * 0.75
                const m = t % 2 ? seat : seatAlt
                const sides = [
                    [0, -(wid / 2 + d), len + 2 * d, 1.25],
                    [0, wid / 2 + d, len + 2 * d, 1.25],
                ]
                for (const [x, z, sx, sz] of sides) {
                    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.75, sz), m)
                    b.position.set(x, y, z)
                    scene.add(b)
                }
                for (const sgn of [-1, 1]) {
                    const b = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.75, wid + 2 * d), m)
                    b.position.set(sgn * (len / 2 + d), y, 0)
                    scene.add(b)
                }
            }
            // arena lights
            for (const [x, z] of [[-10, -6], [10, -6], [-10, 6], [10, 6]]) {
                const sp = new THREE.SpotLight("#fff1dc", 60, 60, 0.6, 0.5, 1.4)
                sp.position.set(x, 22, z)
                sp.target.position.set(x * 0.4, 0, z * 0.4)
                scene.add(sp, sp.target)
            }
            // jumbotron with his photo
            const jumbo = new THREE.Group()
            jumbo.position.set(0, 10.5, 0)
            const body = new THREE.Mesh(new THREE.BoxGeometry(7.4, 4.6, 7.4), new THREE.MeshStandardMaterial({ color: "#0b0b0c", roughness: 0.5, metalness: 0.6 }))
            jumbo.add(body)
            const photo = new THREE.TextureLoader().load("/design/jumbotron.jpg")
            photo.colorSpace = THREE.SRGBColorSpace
            const screenMat = new THREE.MeshBasicMaterial({ map: photo, toneMapped: false })
            for (let i = 0; i < 4; i++) {
                const s = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.9), screenMat)
                const a = (i * Math.PI) / 2
                s.position.set(Math.sin(a) * 3.72, 0, Math.cos(a) * 3.72)
                s.rotation.y = a
                jumbo.add(s)
            }
            const bandC = document.createElement("canvas")
            bandC.width = 1024; bandC.height = 96
            const bg = bandC.getContext("2d")
            bg.fillStyle = "#0b0b0c"; bg.fillRect(0, 0, 1024, 96)
            bg.fillStyle = "#ff5a1f"; bg.font = "bold 56px sans-serif"; bg.textAlign = "center"; bg.textBaseline = "middle"
            bg.fillText("JESSE ADAMU", 512, 50)
            const bandTex = new THREE.CanvasTexture(bandC)
            bandTex.colorSpace = THREE.SRGBColorSpace
            for (let i = 0; i < 4; i++) {
                const band = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.64), new THREE.MeshBasicMaterial({ map: bandTex, toneMapped: false }))
                const a = (i * Math.PI) / 2
                band.position.set(Math.sin(a) * 3.73, -2.62, Math.cos(a) * 3.73)
                band.rotation.y = a
                jumbo.add(band)
            }
            scene.add(jumbo)
        }

        // Ball and its shadow
        const R = 0.62
        const ballTex = new THREE.CanvasTexture(ballCanvas())
        ballTex.colorSpace = THREE.SRGBColorSpace
        const ball = new THREE.Mesh(
            new THREE.SphereGeometry(R, 48, 32),
            new THREE.MeshPhysicalMaterial({ map: ballTex, roughness: 0.75, sheen: 0.4, clearcoat: 0.15 })
        )
        ball.rotation.z = 0.4
        scene.add(ball)
        const shadow = new THREE.Mesh(
            new THREE.PlaneGeometry(2.4, 2.4),
            new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blobCanvas()), transparent: true, depthWrite: false })
        )
        shadow.rotation.x = -Math.PI / 2
        shadow.position.y = 0.01
        scene.add(shadow)
        const pos = toWorld(SPOTS.rest)
        ball.position.copy(pos)

        const fit = () => {
            const w = el.clientWidth, h = el.clientHeight
            renderer.setSize(w, h)
            camera.aspect = w / h
            const halfW = (narrow ? W : L) / 2 + 1.8
            const halfD = (narrow ? L : W) / 2 + 1.8
            const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
            const dist = Math.max(halfW / (t * camera.aspect), halfD / t) * (gym ? 1.25 : 1.05)
            // looking down at a gentle angle, like the floor under your feet
            const tilt = THREE.MathUtils.degToRad(gym ? 48 : 64)
            camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist)
            camera.lookAt(0, gym ? 2.2 : 0, gym ? -1.5 : 0.6)
            camera.updateProjectionMatrix()
        }
        fit()
        window.addEventListener("resize", fit)

        const v = new THREE.Vector3()
        const clock = new THREE.Clock()
        let frames = 0, slow = 0, raf
        const tick = () => {
            const dt = Math.min(clock.getDelta(), 0.05)
            const t = clock.elapsedTime
            if (frames < 90) { frames++; if (dt > 0.045) slow++ ; if (frames === 90 && slow > 45) { setMode("still"); return } }

            const onWord = target.current !== "rest"
            const goal = toWorld(SPOTS[target.current])
            if (onWord) goal.z -= narrow ? 0 : 0.7
            pos.lerp(goal, 1 - Math.exp(-dt * 5))
            const period = 0.62
            const ph = (t % period) / period
            const hgt = (onWord ? 2.2 : 3.2) * 4 * ph * (1 - ph)
            ball.position.set(pos.x, R + hgt, pos.z)
            const squash = ph < 0.06 || ph > 0.94 ? 0.86 : 1
            ball.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash))
            ball.rotation.x += dt * 2.4
            shadow.position.set(pos.x, 0.012, pos.z)
            const sh = 1 - hgt / 4.5
            shadow.scale.setScalar(0.6 + sh * 0.6)
            shadow.material.opacity = 0.3 + sh * 0.7

            renderer.render(scene, camera)

            const rect = el.getBoundingClientRect()
            for (const item of menu) {
                const node = labels.current[item.id]
                if (!node) continue
                v.copy(toWorld(SPOTS[item.id])).project(camera)
                node.style.transform = `translate(${(v.x * 0.5 + 0.5) * rect.width}px, ${(-v.y * 0.5 + 0.5) * rect.height}px) translate(-50%, -50%)`
            }
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)

        return () => {
            disposed = true
            cancelAnimationFrame(raf)
            window.removeEventListener("resize", fit)
            renderer.dispose()
            pmrem.dispose()
            scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach(m => { m.map?.dispose?.(); m.dispose?.() }) })
            renderer.domElement.remove()
        }
    }, [mode, gym])

    const go = (item) => (e) => {
        e.preventDefault()
        target.current = item.id
        setHover(item.id)
        setTimeout(() => navigate(item.to), 700)
    }

    return (
        <main className={`ds c3 c3--${variant}`}>
            <div ref={mount} className="c3-canvas" />
            {mode === "still" && <Still gym={gym} />}
            <nav className={`c3-labels${mode === "still" ? " c3-labels--still" : ""}`} aria-label="Main">
                {menu.map(item => (
                    <Link
                        key={item.id}
                        to={item.to}
                        ref={n => { labels.current[item.id] = n }}
                        className={`c3-label${hover === item.id ? " is-on" : ""}`}
                        onMouseEnter={() => { target.current = item.id; setHover(item.id) }}
                        onMouseLeave={() => { target.current = "rest"; setHover(null) }}
                        onFocus={() => { target.current = item.id; setHover(item.id) }}
                        onClick={go(item)}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>
            <header className="c3-name">
                <h1>Jesse <span>Adamu</span></h1>
                <p>{gym ? "Concept B, the arena" : "Concept A, the floor"}{mode === "still" ? " (still image on this device)" : ""}</p>
            </header>
            <FloatMenu />
        </main>
    )
}
