import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import * as THREE from "three"
import PreviewBar from "./PreviewBar"
import "../css/preview.css"

const spots = [
    { id: "creative", label: "Creative", to: "/portfolio", pos: [-8.2, 0, 1.6] },
    { id: "software", label: "Software", to: "/#engineering-section", pos: [0, 0, 4.4] },
    { id: "hope", label: "The HOPE Project", to: "/preview/court", pos: [8.2, 0, 1.6] },
]

const COURT_W = 28
const COURT_H = 15

function drawCourt(ctx, w, h) {
    const sx = w / COURT_W
    ctx.fillStyle = "#17120e"
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 0.06
    ctx.fillStyle = "#f3efe5"
    for (let y = 0; y < h; y += h / 30) ctx.fillRect(0, y, w, 1)
    ctx.globalAlpha = 1

    ctx.strokeStyle = "rgba(243,239,229,0.85)"
    ctx.lineWidth = Math.max(2, sx * 0.08)
    const pad = sx * 0.4
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2)
    ctx.beginPath(); ctx.moveTo(w / 2, pad); ctx.lineTo(w / 2, h - pad); ctx.stroke()
    ctx.beginPath(); ctx.arc(w / 2, h / 2, sx * 1.8, 0, Math.PI * 2); ctx.stroke()

    for (const side of [0, 1]) {
        const x0 = side ? w - pad : pad
        const dir = side ? -1 : 1
        ctx.fillStyle = "rgba(255,90,31,0.22)"
        ctx.fillRect(side ? x0 - sx * 5.8 : x0, h / 2 - sx * 2.45, sx * 5.8, sx * 4.9)
        ctx.strokeRect(side ? x0 - sx * 5.8 : x0, h / 2 - sx * 2.45, sx * 5.8, sx * 4.9)
        ctx.beginPath(); ctx.arc(x0 + dir * sx * 5.8, h / 2, sx * 1.8, 0, Math.PI * 2); ctx.stroke()
        ctx.beginPath()
        ctx.arc(x0 + dir * sx * 1.6, h / 2, sx * 6.75, side ? Math.PI / 2 + 0.2 : -Math.PI / 2 + 0.2, side ? Math.PI * 1.5 - 0.2 : Math.PI / 2 - 0.2)
        ctx.stroke()
    }

    ctx.fillStyle = "rgba(243,239,229,0.9)"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = `${Math.round(sx * 1.5)}px BuiltTitlingRg, Impact, sans-serif`
    ctx.fillText("JESSE ADAMU", w / 2, h / 2)
}

function ballTexture() {
    const c = document.createElement("canvas")
    c.width = 512; c.height = 256
    const ctx = c.getContext("2d")
    ctx.fillStyle = "#ff5a1f"
    ctx.fillRect(0, 0, 512, 256)
    ctx.strokeStyle = "#1a0d06"
    ctx.lineWidth = 6
    for (const x of [0, 128, 256, 384]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke() }
    ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(512, 128); ctx.stroke()
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
}

function shadowTexture() {
    const c = document.createElement("canvas")
    c.width = c.height = 128
    const ctx = c.getContext("2d")
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, "rgba(0,0,0,0.7)")
    g.addColorStop(1, "rgba(0,0,0,0)")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
}

// Fallback when the device has no WebGL: the same court, drawn flat.
function drawFlat(wrap, labels) {
    const canvas = document.createElement("canvas")
    wrap.prepend(canvas)
    const paint = () => {
        const { clientWidth: w, clientHeight: h } = wrap
        const dpr = Math.min(window.devicePixelRatio, 2)
        canvas.width = w * dpr
        canvas.height = h * dpr
        const ctx = canvas.getContext("2d")
        ctx.fillStyle = "#0b0a09"
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        const scale = Math.min((w * 0.92) / COURT_W, (h * 0.62) / COURT_H)
        const cw = COURT_W * scale, ch = COURT_H * scale
        const ox = (w - cw) / 2, oy = h * 0.3
        ctx.save()
        ctx.scale(dpr, dpr)
        ctx.translate(ox, oy)
        drawCourt(ctx, cw, ch)
        ctx.restore()
        spots.forEach((spot, i) => {
            const el = labels[i]
            if (!el) return
            const x = ox + (spot.pos[0] / COURT_W + 0.5) * cw
            const y = oy + (spot.pos[2] / COURT_H + 0.5) * ch
            el.style.transform = `translate(-50%, 0) translate(${x}px, ${y}px)`
        })
    }
    paint()
    document.fonts?.load("120px BuiltTitlingRg").then(paint).catch(() => {})
    const ro = new ResizeObserver(paint)
    ro.observe(wrap)
    return () => { ro.disconnect(); canvas.remove() }
}

export default function Court() {
    const wrapRef = useRef(null)
    const labelRefs = useRef([])

    useEffect(() => {
        const wrap = wrapRef.current
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let renderer
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
        } catch {
            return drawFlat(wrap, labelRefs.current)
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.setClearColor(0x0b0a09)
        wrap.prepend(renderer.domElement)

        const scene = new THREE.Scene()
        scene.fog = new THREE.Fog(0x0b0a09, 30, 60)
        const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
        const court = new THREE.Group()
        scene.add(court)

        scene.add(new THREE.HemisphereLight(0xfff3e0, 0x1a1410, 1.4))
        const sun = new THREE.DirectionalLight(0xffffff, 1.6)
        sun.position.set(6, 14, 8)
        scene.add(sun)

        const floorCanvas = document.createElement("canvas")
        floorCanvas.width = 2048
        floorCanvas.height = Math.round(2048 * COURT_H / COURT_W)
        const floorTex = new THREE.CanvasTexture(floorCanvas)
        floorTex.colorSpace = THREE.SRGBColorSpace
        floorTex.anisotropy = 4
        const paint = () => { drawCourt(floorCanvas.getContext("2d"), floorCanvas.width, floorCanvas.height); floorTex.needsUpdate = true }
        paint()
        document.fonts?.load("120px BuiltTitlingRg").then(paint).catch(() => {})

        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(COURT_W, COURT_H),
            new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 })
        )
        floor.rotation.x = -Math.PI / 2
        court.add(floor)

        const ringGeo = new THREE.RingGeometry(0.9, 1.15, 48)
        const rings = spots.map(spot => {
            const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.9, side: THREE.DoubleSide }))
            ring.rotation.x = -Math.PI / 2
            ring.position.set(spot.pos[0], 0.02, spot.pos[2])
            court.add(ring)
            return ring
        })

        const ballTex = ballTexture()
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.6, 48, 32), new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.75 }))
        court.add(ball)
        const shadowTex = shadowTexture()
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
        shadow.rotation.x = -Math.PI / 2
        shadow.position.y = 0.01
        court.add(shadow)

        let aspect = 1
        const pointer = { x: 0, y: 0 }
        let boost = 0

        const resize = () => {
            const { clientWidth: w, clientHeight: h } = wrap
            renderer.setSize(w, h, false)
            aspect = w / h
            camera.aspect = aspect
            if (aspect < 1) {
                court.rotation.y = Math.PI / 2
                camera.fov = 52
                camera.position.set(0, 25, 13)
            } else {
                court.rotation.y = 0
                camera.fov = 40
                camera.position.set(0, 15, 17)
            }
            camera.updateProjectionMatrix()
        }
        const ro = new ResizeObserver(resize)
        ro.observe(wrap)
        resize()

        const onMove = e => {
            const r = wrap.getBoundingClientRect()
            pointer.x = (e.clientX - r.left) / r.width - 0.5
            pointer.y = (e.clientY - r.top) / r.height - 0.5
        }
        const onTap = () => { boost = 1 }
        wrap.addEventListener("pointermove", onMove)
        wrap.addEventListener("pointerdown", onTap)

        const world = new THREE.Vector3()
        const base = new THREE.Vector3()
        const placeLabels = () => {
            const { clientWidth: w, clientHeight: h } = wrap
            rings.forEach((ring, i) => {
                const el = labelRefs.current[i]
                if (!el) return
                ring.getWorldPosition(world)
                world.project(camera)
                el.style.transform = `translate(-50%, 0) translate(${(world.x * 0.5 + 0.5) * w}px, ${(-world.y * 0.5 + 0.5) * h + 18}px)`
            })
        }

        let raf = 0
        const clock = new THREE.Clock()
        const frame = () => {
            const t = clock.getElapsedTime()
            boost = Math.max(0, boost - 0.012)
            const height = 1.6 + boost * 3
            const bounce = Math.abs(Math.sin(t * 3.2))
            ball.position.set(Math.sin(t * 0.35) * 9, 0.6 + bounce * height, Math.cos(t * 0.5) * 2.2)
            ball.rotation.z -= 0.04
            ball.rotation.x += 0.02
            shadow.position.x = ball.position.x
            shadow.position.z = ball.position.z
            shadow.scale.setScalar(1 - bounce * 0.4)
            rings.forEach((ring, i) => ring.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.08))
            base.set(pointer.x * 3, 0, pointer.y * 2)
            camera.lookAt(base)
            renderer.render(scene, camera)
            placeLabels()
            raf = requestAnimationFrame(frame)
        }

        if (reduce) {
            ball.position.set(0, 0.6, 0)
            shadow.position.set(0, 0.01, 0)
            camera.lookAt(0, 0, 0)
            renderer.render(scene, camera)
            placeLabels()
        } else {
            frame()
        }

        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            wrap.removeEventListener("pointermove", onMove)
            wrap.removeEventListener("pointerdown", onTap)
            scene.traverse(obj => {
                obj.geometry?.dispose()
                obj.material?.map?.dispose()
                obj.material?.dispose()
            })
            renderer.dispose()
            renderer.domElement.remove()
        }
    }, [])

    return (
        <div className="pv ct">
            <div className="ct-stage" ref={wrapRef}>
                <div className="ct-copy">
                    <h1>Jesse Adamu</h1>
                    <p className="ct-title">Software engineer <span>and</span> creative.</p>
                    <p>I build web apps like HOPE HQ and Green Room, design for Nigeria Basketball, and founded The HOPE Project. Tap the court to dribble.</p>
                </div>
                {spots.map((spot, i) => (
                    <Link
                        key={spot.id}
                        to={spot.to}
                        className="ct-spot"
                        ref={el => { labelRefs.current[i] = el }}
                    >
                        {spot.label}
                    </Link>
                ))}
            </div>
            <PreviewBar />
        </div>
    )
}
