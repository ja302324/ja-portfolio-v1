import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js"
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js"
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js"
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js"
import { ballCanvas, loadImage, hasWebGL } from "./Court3D"
import P from "./arenaParts.json"
import FloatMenu from "../FloatMenu"
import "../../css/design.css"
import "./court3d.css"

// The arena entrance, built from the five pieces Jesse approved in 3D Builds:
// the FIBA hoop (loaded as a model), the court, the stands, the jumbotron and the roof.
// Every size comes from arenaParts.json. Each block of the stands is a menu item.

const F = P.floor, S = P.stands, J = P.jumbotron, R = P.roof
const D = S.tread
const rowTop = (r) => S.firstRow + r * S.rise
const ON = "#ff5a1f"
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// each menu block: where its seats are, where its name sits and where the ball waits
const SECTIONS = S.sections.map(s => {
    const mid = Math.floor(S.rows / 2)
    const y = rowTop(mid) + 1.6
    const anchor = s.side === "far" ? [s.half * 8.75, y, -(S.frontSide + mid * D)]
        : s.side === "near" ? [s.half * 8.75, y, S.frontSide + mid * D]
            : s.side === "left" ? [-(S.frontEnd + mid * D), y, 0]
                : [S.frontEnd + mid * D, y, 0]
    return { ...s, anchor }
})
const sectionFor = (side, x) => SECTIONS.find(s => s.side === side && (s.half === 0 || s.half === (x < 0 ? -1 : 1)))

function tint(img, colour) {
    const c = document.createElement("canvas")
    c.width = img.width; c.height = img.height
    const g = c.getContext("2d")
    g.drawImage(img, 0, 0)
    g.globalCompositeOperation = "source-in"
    g.fillStyle = colour
    g.fillRect(0, 0, c.width, c.height)
    return c
}

// the whole floor: maple boards end to end in rows, each row stepped a third of a board,
// the painted court in dark lines with green keys, and the three marks on the floor
export function floorCanvas({ sig, logo, nbbf } = {}, width = 4096) {
    const s = width / F.length
    const w = width, h = Math.round(F.width * s)
    const c = document.createElement("canvas")
    c.width = w; c.height = h
    const g = c.getContext("2d")
    const px = (x) => (x + F.length / 2) * s
    const pz = (z) => (z + F.width / 2) * s
    let seed = 11
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

    g.fillStyle = F.seam
    g.fillRect(0, 0, w, h)
    const bl = F.board.length * s, bw = F.board.width * s, gap = Math.max(1, F.board.seam * s)
    for (let row = 0, y = 0; y < h; row++, y += bw + gap) {
        for (let x = -((row % 3) * (bl + gap)) / 3; x < w; x += bl + gap) {
            g.fillStyle = F.tones[Math.floor(rnd() * F.tones.length)]
            g.fillRect(x, y, bl, bw)
        }
    }
    // fine grain along the boards
    g.globalAlpha = 0.05
    for (let i = 0; i < 3000; i++) {
        g.fillStyle = i % 2 ? "#8a6232" : "#fff6e2"
        g.fillRect(rnd() * w, rnd() * h, (0.3 + rnd()) * s, 1)
    }
    g.globalAlpha = 1

    // green keys, inside the lines
    g.fillStyle = F.paint
    for (const k of [-1, 1]) g.fillRect(px(k * 11.125 - 2.875), pz(-2.4), 5.75 * s, 4.8 * s)

    // lines, measured to their centres
    g.strokeStyle = g.fillStyle = F.lines
    g.lineWidth = F.lineWidth * s
    const line = (x0, z0, x1, z1) => { g.beginPath(); g.moveTo(px(x0), pz(z0)); g.lineTo(px(x1), pz(z1)); g.stroke() }
    const arc = (x, z, r, a0, a1) => { g.beginPath(); g.arc(px(x), pz(z), r * s, a0, a1); g.stroke() }
    const box = (x, z, lx, lz) => g.fillRect(px(x - lx / 2), pz(z - lz / 2), lx * s, lz * s)
    g.strokeRect(px(-14.025), pz(-7.525), 28.05 * s, 15.05 * s)
    line(0, -7.65, 0, 7.65)
    arc(0, 0, 1.775, 0, Math.PI * 2)
    const th = Math.asin(6.575 / 6.725)
    for (const k of [-1, 1]) {
        // the court side of a circle is on the left for the right basket (k = 1)
        const toCourt = k === 1 ? [Math.PI / 2, Math.PI * 1.5] : [-Math.PI / 2, Math.PI / 2]
        const toLine = k === 1 ? [-Math.PI / 2, Math.PI / 2] : [Math.PI / 2, Math.PI * 1.5]
        line(k * 8.225, -2.425, k * 14, -2.425)
        line(k * 8.225, 2.425, k * 14, 2.425)
        line(k * 8.225, -2.425, k * 8.225, 2.425)
        for (const z of [-2.5, 2.5]) {
            for (const x of [10.975, 10.075, 9.175]) box(k * x, z, 0.05, 0.1)
            box(k * 12.05, z, 0.4, 0.1)
        }
        // free throw circle: solid toward the court, dashed inside the key
        arc(k * 8.225, 0, 1.775, ...toCourt)
        g.setLineDash([0.3 * s, 0.3 * s])
        arc(k * 8.225, 0, 1.775, ...toLine)
        g.setLineDash([])
        // three point line
        if (k === 1) arc(12.425, 0, 6.725, Math.PI - th, Math.PI + th)
        else arc(-12.425, 0, 6.725, -th, th)
        line(k * 11.015, -6.575, k * 14, -6.575)
        line(k * 11.015, 6.575, k * 14, 6.575)
        // no charge semicircle
        arc(k * 12.425, 0, 1.275, ...toCourt)
        line(k * 12.425, -1.275, k * 12.8, -1.275)
        line(k * 12.425, 1.275, k * 12.8, 1.275)
    }

    if (logo) {
        const L = F.hopeLogo, lw = L.width * s, lh = lw * logo.height / logo.width
        g.drawImage(tint(logo, L.colour), px(L.at[0]) - lw / 2, pz(L.at[1]) - lh / 2, lw, lh)
    }
    if (nbbf) {
        const N = F.nbbf, nw = N.width * s, nh = nw * nbbf.height / nbbf.width
        g.drawImage(nbbf, px(N.at[0]) - nw / 2, pz(N.at[1]) - nh / 2, nw, nh)
    }
    if (sig) {
        const G = F.signature, sw = G.width * s, sh = sw * sig.height / sig.width
        const out = tint(sig, G.outline), fill = tint(sig, G.fill)
        const d = G.outlineWidth * s
        for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8
            g.drawImage(out, px(0) - sw / 2 + Math.cos(a) * d, pz(0) - sh / 2 + Math.sin(a) * d, sw, sh)
        }
        g.drawImage(fill, px(0) - sw / 2, pz(0) - sh / 2, sw, sh)
    }
    return c
}

function ledCanvas(length, text) {
    const H = P.ledBoards.height
    const c = document.createElement("canvas")
    c.width = 1024; c.height = Math.round(1024 * H / length)
    const g = c.getContext("2d")
    const s = c.width / length
    g.fillStyle = "#101113"; g.fillRect(0, 0, c.width, c.height)
    g.fillStyle = ON
    g.fillRect(0, 0, 0.18 * s, c.height)
    g.fillRect(c.width - 0.18 * s, 0, 0.18 * s, c.height)
    g.fillStyle = "#f4f2ec"
    g.font = `bold ${Math.round(text * s)}px "Space Grotesk", sans-serif`
    g.textAlign = "center"; g.textBaseline = "middle"
    g.fillText(P.ledBoards.words, c.width / 2, c.height / 2 + 2)
    return c
}

// the dark board along the front of a stand, with the names of its blocks
function fasciaCanvas(length, names) {
    const FA = S.fascia
    const c = document.createElement("canvas")
    c.width = 4096; c.height = Math.round(4096 * FA.height / length)
    const g = c.getContext("2d")
    const s = c.width / length
    g.fillStyle = FA.colour; g.fillRect(0, 0, c.width, c.height)
    g.fillStyle = "#f4f2ec"
    g.font = `bold ${Math.round(FA.text * s)}px "Space Grotesk", sans-serif`
    g.textAlign = "center"; g.textBaseline = "middle"
    for (const { label, u } of names) g.fillText(label.toUpperCase(), u * c.width, c.height / 2 + 2)
    return c
}

// a padded stadium seat on a dark base, facing local +z
function seatGeometry(rounded) {
    const grey = new THREE.Color(S.seat.colour), dark = new THREE.Color(S.seat.base), head = grey.clone().offsetHSL(0, 0, 0.04)
    const part = (geo, colour, x, y, z) => {
        const gg = geo.index ? geo.toNonIndexed() : geo
        gg.translate(x, y, z)
        const n = gg.attributes.position.count
        const col = new Float32Array(n * 3)
        for (let i = 0; i < n; i++) colour.toArray(col, i * 3)
        gg.setAttribute("color", new THREE.BufferAttribute(col, 3))
        return gg
    }
    const soft = (w, h, d, r) => (rounded ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d))
    return mergeGeometries([
        part(new THREE.BoxGeometry(0.42, 0.28, 0.38), dark, 0, 0.14, -0.02),
        part(soft(0.48, 0.12, 0.46, 0.04), grey, 0, 0.34, 0.02),
        part(soft(0.48, 0.62, 0.12, 0.04), grey, 0, 0.68, -0.2),
        part(new THREE.BoxGeometry(0.4, 0.18, 0.07), head, 0, 0.88, -0.125),
    ])
}

// lights on a rectangle around the court, as the roof model lays them out
function ring(hx, hz, pitch) {
    const pts = []
    const nx = Math.floor((2 * hx) / pitch), nz = Math.floor((2 * hz) / pitch)
    for (let i = 0; i <= nx; i++) { const x = -hx + i * pitch; pts.push([x, -hz], [x, hz]) }
    for (let j = 1; j < nz; j++) { const z = -hz + j * pitch; pts.push([-hx, z], [hx, z]) }
    return pts
}

export default function Arena() {
    const mount = useRef(null)
    const labelEls = useRef({})
    const hoverRef = useRef(null)
    const sweepRef = useRef(null)
    const [hover, setHover] = useState(null)
    const [mode, setMode] = useState(() => (hasWebGL() ? "3d" : "still"))
    const [moved, setMoved] = useState(false)
    const [courtside, setCourtside] = useState(false)
    const [still, setStill] = useState(null)
    const navigate = useNavigate()

    useEffect(() => {
        if (mode !== "still") return
        let on = true
        Promise.all([loadImage("/design/signature.png"), loadImage("/design/hope-logo.svg"), loadImage("/design/nbbf.png")])
            .then(([sig, logo, nbbf]) => { if (on) setStill(floorCanvas({ sig, logo, nbbf }, 2048).toDataURL("image/jpeg", 0.85)) })
        return () => { on = false }
    }, [mode])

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
        const coarse = window.matchMedia("(pointer: coarse)").matches
        const high = !narrow && !coarse
        const CAM = P.camera, LT = P.lights

        let renderer
        try {
            renderer = new THREE.WebGLRenderer({ antialias: !high, powerPreference: "high-performance" })
        } catch { setMode("still"); return }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, high ? 1.5 : 1.25))
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = LT.exposure
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.shadowMap.enabled = high
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        el.appendChild(renderer.domElement)
        const aniso = renderer.capabilities.getMaxAnisotropy()

        const scene = new THREE.Scene()
        scene.background = new THREE.Color("#0c0d10")
        scene.fog = new THREE.Fog("#0c0d10", 40, 90)
        const pmrem = new THREE.PMREMGenerator(renderer)
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
        scene.environmentIntensity = 0.55

        const start = narrow ? CAM.startOnPhones : CAM.start
        const camera = new THREE.PerspectiveCamera(narrow ? CAM.fovOnPhones : CAM.fov, 1, 0.1, 200)
        camera.position.set(...start.position)

        const OB = CAM.orbit
        const controls = new OrbitControls(camera, renderer.domElement)
        controls.target.set(...start.target)
        controls.enableDamping = true
        controls.dampingFactor = 0.07
        controls.enablePan = false
        controls.minDistance = OB.minDistance
        controls.maxDistance = narrow ? OB.maxDistanceOnPhones : OB.maxDistance
        controls.minPolarAngle = OB.minPolar
        controls.maxPolarAngle = OB.maxPolar
        controls.autoRotate = true
        controls.autoRotateSpeed = 0.3
        controls.addEventListener("start", () => { controls.autoRotate = false; setMoved(true) })

        // ---------- materials ----------
        const concrete = new THREE.MeshStandardMaterial({ color: "#7d8085", roughness: 0.92 })
        const darkMetal = new THREE.MeshStandardMaterial({ color: "#16181c", metalness: 0.6, roughness: 0.45 })
        const steel = new THREE.MeshStandardMaterial({ color: "#3a3d41", metalness: 0.55, roughness: 0.5 })
        const glowing = (colour, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(k), toneMapped: false })
        const unitBox = new THREE.BoxGeometry(1, 1, 1)
        const tmpM = new THREE.Matrix4(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3()
        const noTurn = new THREE.Quaternion()
        // many boxes in one draw: each entry is [x, y, z, sx, sy, sz]
        const boxes = (list, mat, shadows = false) => {
            const m = new THREE.InstancedMesh(unitBox, mat, list.length)
            list.forEach(([x, y, z, sx, sy, sz], i) => m.setMatrixAt(i, tmpM.compose(tmpP.set(x, y, z), noTurn, tmpS.set(sx, sy, sz))))
            m.castShadow = shadows && high
            m.receiveShadow = shadows
            scene.add(m)
            return m
        }

        // ---------- lights ----------
        scene.add(new THREE.HemisphereLight("#fff6ea", "#1b1713", LT.ambient))
        const key = new THREE.DirectionalLight("#fff3e2", LT.key.intensity)
        key.position.set(...LT.key.position)
        key.castShadow = high
        key.shadow.mapSize.set(2048, 2048)
        const [sx, sz] = LT.key.shadowArea
        Object.assign(key.shadow.camera, { left: -sx / 2, right: sx / 2, top: sz / 2, bottom: -sz / 2, near: 5, far: 60 })
        key.shadow.bias = -0.0004
        key.shadow.normalBias = 0.03
        key.shadow.radius = 4
        scene.add(key)
        for (const [x, y, z] of LT.spots.positions) {
            const sp = new THREE.SpotLight("#fff1dc", LT.spots.intensity, 60, LT.spots.angle, LT.spots.softness, 1.6)
            sp.position.set(x, y, z)
            sp.target.position.set(x * 0.6, 0, z * 0.6)
            scene.add(sp, sp.target)
        }

        // ---------- walls, open at the top so the roof shows ----------
        const W = P.walls
        const wallMat = new THREE.MeshStandardMaterial({ color: W.colour, side: THREE.BackSide, roughness: 1 })
        const hidden = new THREE.MeshBasicMaterial({ visible: false })
        const walls = new THREE.Mesh(new THREE.BoxGeometry(W.length, W.height, W.width), [wallMat, wallMat, hidden, hidden, wallMat, wallMat])
        walls.position.y = W.height / 2
        scene.add(walls)

        // ---------- the floor ----------
        const floorPx = high ? 4096 : 2048
        const floorTex = new THREE.CanvasTexture(floorCanvas({}, floorPx))
        floorTex.colorSpace = THREE.SRGBColorSpace
        floorTex.anisotropy = aniso
        const FI = F.finish
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(F.length, F.width),
            new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: FI.roughness, clearcoat: FI.clearcoat, clearcoatRoughness: FI.clearcoatRoughness, envMapIntensity: FI.reflections })
        )
        floor.rotation.x = -Math.PI / 2
        floor.position.y = 0.01
        floor.receiveShadow = true
        scene.add(floor)
        const floorY = floor.position.y

        // ---------- hoops: the approved model, one at each endline ----------
        new GLTFLoader().load(P.hoop.model, (gltf) => {
            if (disposed) return
            for (const sgn of [-1, 1]) {
                const hoop = sgn < 0 ? gltf.scene : gltf.scene.clone()
                hoop.position.set(sgn * P.hoop.endline, floorY, 0)
                hoop.rotation.y = sgn < 0 ? 0 : Math.PI
                hoop.traverse(o => {
                    if (!o.isMesh) return
                    o.castShadow = high && o.name !== "net" && o.name !== "glass"
                    o.receiveShadow = true
                    if (o.name === "glass") { o.material.transparent = true; o.material.depthWrite = false }
                })
                scene.add(hoop)
            }
        })

        // ---------- courtside LED boards ----------
        const LB = P.ledBoards
        const ledSpots = [
            ...LB.sides.x.flatMap(x => [{ x, z: -LB.sides.z, ry: 0, len: LB.sides.length, text: LB.sides.text }, { x, z: LB.sides.z, ry: Math.PI, len: LB.sides.length, text: LB.sides.text }]),
            ...LB.ends.z.flatMap(z => [{ x: -LB.ends.x, z, ry: Math.PI / 2, len: LB.ends.length, text: LB.ends.text }, { x: LB.ends.x, z, ry: -Math.PI / 2, len: LB.ends.length, text: LB.ends.text }]),
        ]
        const ledMats = {}
        for (const b of ledSpots) {
            const k = `${b.len}`
            if (!ledMats[k]) {
                const t = new THREE.CanvasTexture(ledCanvas(b.len, b.text))
                t.colorSpace = THREE.SRGBColorSpace
                t.anisotropy = aniso
                ledMats[k] = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(0.9, 0.9, 0.9) })
            }
            const g = new THREE.Group()
            g.position.set(b.x, floorY, b.z)
            g.rotation.y = b.ry
            const body = new THREE.Mesh(new THREE.BoxGeometry(b.len, LB.height, LB.depth), darkMetal)
            body.position.y = LB.height / 2
            body.castShadow = high
            const face = new THREE.Mesh(new THREE.PlaneGeometry(b.len, LB.height), ledMats[k])
            face.position.set(0, LB.height / 2, LB.depth / 2 + 0.005)
            g.add(body, face)
            scene.add(g)
        }

        // ---------- stands: sixteen rows all round, turning the corners ----------
        // each row is a frame: the side rows run the full length including the corners,
        // the end rows fill between them
        const steps = []
        for (let r = 0; r < S.rows; r++) {
            const X = S.frontEnd + r * D, Z = S.frontSide + r * D, top = rowTop(r)
            for (const k of [-1, 1]) {
                steps.push([0, top / 2, k * (Z + D / 2), 2 * (X + D), top, D])
                steps.push([k * (X + D / 2), top / 2, 0, D, top, 2 * Z])
            }
        }
        boxes(steps, concrete, true)

        const seatGeo = seatGeometry(high)
        const placed = Object.fromEntries(SECTIONS.map(s => [s.id, []]))
        const half = S.aisleWidth / 2
        const inAisle = (v, list) => list.some(a => Math.abs(v - a) < half)
        const P2 = S.seat.pitch
        for (let r = 0; r < S.rows; r++) {
            const X = S.frontEnd + r * D, Z = S.frontSide + r * D, y = rowTop(r)
            const nSide = Math.floor((2 * (X + D)) / P2)
            for (let i = 0; i < nSide; i++) {
                const x = -(X + D) + (2 * (X + D) - nSide * P2) / 2 + P2 * (i + 0.5)
                if (inAisle(x, S.aislesAlongSides)) continue
                placed[sectionFor("far", x).id].push([x, y, -(Z + D * 0.55), 0])
                placed[sectionFor("near", x).id].push([x, y, Z + D * 0.55, Math.PI])
            }
            const nEnd = Math.floor((2 * Z) / P2)
            for (let i = 0; i < nEnd; i++) {
                const z = -Z + (2 * Z - nEnd * P2) / 2 + P2 * (i + 0.5)
                if (inAisle(z, S.aislesAlongEnds)) continue
                placed[sectionFor("left", -1).id].push([-(X + D * 0.55), y, z, Math.PI / 2])
                placed[sectionFor("right", 1).id].push([X + D * 0.55, y, z, -Math.PI / 2])
            }
        }
        const sectionMats = {}
        const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0)
        for (const s of SECTIONS) {
            const list = placed[s.id]
            const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 })
            const seats = new THREE.InstancedMesh(seatGeo, mat, list.length)
            list.forEach(([x, y, z, ry], i) => seats.setMatrixAt(i, tmpM.compose(tmpP.set(x, y, z), q.setFromAxisAngle(up, ry), tmpS.set(1, 1, 1))))
            seats.receiveShadow = true
            scene.add(seats)
            sectionMats[s.id] = mat
        }

        // invisible blocks over each section, so pointing at the stands is cheap. They sit on
        // their own layer, which the camera never draws, so the shading passes ignore them too
        const pickMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })
        const pickers = []
        const XE = S.frontEnd + S.rows * D, ZE = S.frontSide + S.rows * D, YE = rowTop(S.rows) + 1
        for (const s of SECTIONS) {
            let b
            if (s.side === "far" || s.side === "near") {
                const zc = (s.side === "far" ? -1 : 1) * (S.frontSide + ZE) / 2
                b = [s.half * XE / 2, YE / 2, zc, XE, YE, ZE - S.frontSide]
            } else {
                b = [(s.side === "left" ? -1 : 1) * (S.frontEnd + XE) / 2, YE / 2, 0, XE - S.frontEnd, YE, 2 * S.frontSide]
            }
            const m = new THREE.Mesh(unitBox, pickMat)
            m.position.set(b[0], b[1], b[2])
            m.scale.set(b[3], b[4], b[5])
            m.userData.id = s.id
            m.layers.set(1)
            scene.add(m)
            pickers.push(m)
        }

        // section boards along the front of each stand, carrying the menu names
        const FA = S.fascia
        const fronts = [
            { side: "far", pos: [0, -(S.frontSide - FA.inset)], ry: 0, len: 2 * S.frontEnd },
            { side: "near", pos: [0, S.frontSide - FA.inset], ry: Math.PI, len: 2 * S.frontEnd },
            { side: "left", pos: [-(S.frontEnd - FA.inset), 0], ry: Math.PI / 2, len: 2 * S.frontSide },
            { side: "right", pos: [S.frontEnd - FA.inset, 0], ry: -Math.PI / 2, len: 2 * S.frontSide },
        ]
        for (const f of fronts) {
            // where along the board each name falls, seen from the court
            const ax = [Math.cos(f.ry), -Math.sin(f.ry)]
            const names = SECTIONS.filter(s => s.side === f.side).map(s => {
                const along = (s.anchor[0] - f.pos[0]) * ax[0] + (s.anchor[2] - f.pos[1]) * ax[1]
                return { label: s.label, u: 0.5 + along / f.len }
            })
            const t = new THREE.CanvasTexture(fasciaCanvas(f.len, names))
            t.colorSpace = THREE.SRGBColorSpace
            t.anisotropy = aniso
            const board = new THREE.Mesh(new THREE.PlaneGeometry(f.len, FA.height), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(0.85, 0.85, 0.85) }))
            board.position.set(f.pos[0], FA.height / 2, f.pos[1])
            board.rotation.y = f.ry
            scene.add(board)
        }

        // ---------- jumbotron ----------
        const jumbo = new THREE.Group()
        const C2 = J.casing, TR = J.topRing, BR = J.bottomRing, SC = J.screens
        const block = (L2, H2, W2, y, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(L2, H2, W2), mat); m.position.y = y; jumbo.add(m); return m }
        block(C2.length, C2.height, C2.width, C2.bottom + C2.height / 2, darkMetal)
        block(TR.length, TR.height, TR.width, TR.bottom + TR.height / 2, darkMetal)
        block(BR.length, BR.height, BR.width, BR.bottom + BR.height / 2, darkMetal)
        const photo = new THREE.TextureLoader().load("/design/jumbotron.jpg", (t) => {
            // crop the photo to fill each screen
            for (const { mesh, aspect } of screens) {
                const tex = t.clone()
                const ia = t.image.width / t.image.height
                if (ia > aspect) { tex.repeat.set(aspect / ia, 1); tex.offset.set((1 - aspect / ia) / 2, 0) }
                else { tex.repeat.set(1, ia / aspect); tex.offset.set(0, (1 - ia / aspect) / 2) }
                tex.needsUpdate = true
                mesh.material.map = tex
                mesh.material.needsUpdate = true
            }
        })
        photo.colorSpace = THREE.SRGBColorSpace
        photo.anisotropy = aniso
        const screens = []
        const faces = (len, h, y, out, make) => {
            for (const [x, z, ry, w] of [[0, out[1], 0, len[0]], [0, -out[1], Math.PI, len[0]], [out[0], 0, Math.PI / 2, len[1]], [-out[0], 0, -Math.PI / 2, len[1]]]) {
                const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), make(w, h))
                m.position.set(x, y, z)
                m.rotation.y = ry
                jumbo.add(m)
            }
        }
        faces([SC.long, SC.short], SC.height, SC.centre, [C2.length / 2 + 0.02, C2.width / 2 + 0.02], (w, h) => {
            const mat = new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(0.9, 0.9, 0.9) })
            screens.push({ mesh: null, aspect: w / h, mat })
            return mat
        })
        // tie each screen mesh to its entry, in the order they were made
        jumbo.children.filter(m => m.material && screens.some(s => s.mat === m.material)).forEach((m, i) => { screens[i].mesh = m })
        faces([TR.length - 0.2, TR.width - 0.2], J.topBand.height, J.topBand.centre, [TR.length / 2 + 0.02, TR.width / 2 + 0.02], () => glowing(J.topBand.colour, 1.6))
        faces([BR.length - 0.2, BR.width - 0.2], J.bottomBand.height, J.bottomBand.centre, [BR.length / 2 + 0.02, BR.width / 2 + 0.02], () => glowing(J.bottomBand.colour, 1.6))
        const T2 = J.truss, ty = T2.bottom + T2.depth / 2
        for (const z of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(T2.length, T2.depth, 0.3), steel); m.position.set(0, ty, z * (T2.width / 2 - 0.15)); jumbo.add(m) }
        for (const x of [-1, 0, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, T2.depth, T2.width), steel); m.position.set(x * (T2.length / 2 - 0.15), ty, 0); jumbo.add(m) }
        const cableLen = J.cables.top - (T2.bottom + T2.depth)
        for (const [x, z] of J.cables.at) {
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, cableLen, 6), darkMetal)
            cable.position.set(x, T2.bottom + T2.depth + cableLen / 2, -z)
            jumbo.add(cable)
        }
        scene.add(jumbo)

        // ---------- roof: trusses, purlins, deck, light bridges and floodlights ----------
        const RT = R.trusses
        const span = W.width - 0.6
        const parts = []
        const add = (geo, x, y, z, rx = 0) => { geo.rotateX(rx); geo.translate(x, y, z); parts.push(geo) }
        add(new THREE.BoxGeometry(RT.thickness, RT.chord, span), 0, RT.bottom + RT.chord / 2, 0)
        add(new THREE.BoxGeometry(RT.thickness, RT.chord, span), 0, RT.top - RT.chord / 2, 0)
        const y0 = RT.bottom + RT.chord, y1 = RT.top - RT.chord
        for (let z = -span / 2, upward = true; z < span / 2 - 0.01; z += RT.panel, upward = !upward) {
            const z1 = Math.min(z + RT.panel, span / 2)
            const dy = (upward ? 1 : -1) * (y1 - y0), dz = z1 - z
            add(new THREE.BoxGeometry(RT.web, RT.web, Math.hypot(dy, dz)), 0, (y0 + y1) / 2, (z + z1) / 2, -Math.atan2(dy, dz))
        }
        const trussGeo = mergeGeometries(parts)
        const trusses = new THREE.InstancedMesh(trussGeo, steel, RT.x.length)
        RT.x.forEach((x, i) => trusses.setMatrixAt(i, tmpM.makeTranslation(x, 0, 0)))
        scene.add(trusses)
        const PU = R.purlins
        boxes(PU.z.map(z => [0, RT.top - PU.size / 2, z, W.length - 0.6, PU.size, PU.size]), steel)
        const BRG = R.bridges
        boxes([
            ...BRG.z.map(z => [0, BRG.at + BRG.size / 2, z, W.length - 0.6, BRG.size, BRG.size]),
            ...BRG.x.map(x => [x, BRG.at + BRG.size / 2, 0, BRG.size, BRG.size, span]),
        ], steel)
        const deck = new THREE.Mesh(new THREE.PlaneGeometry(W.length, W.width), new THREE.MeshStandardMaterial({ color: R.deck.colour, roughness: 0.6, metalness: 0.2 }))
        deck.rotation.x = Math.PI / 2
        deck.position.y = R.deck.at + 0.15
        scene.add(deck)
        const LI = R.lights, HS = LI.housing
        const courtLights = LI.courtRings.flatMap(rg => ring(rg.x, rg.z, rg.pitch))
        const standLights = []
        for (let x = LI.overSides.x[0]; x <= LI.overSides.x[1] + 0.01; x += LI.overSides.pitch) standLights.push([x, -LI.overSides.z], [x, LI.overSides.z])
        for (let z = LI.overEnds.z[0]; z <= LI.overEnds.z[1] + 0.01; z += LI.overEnds.pitch) standLights.push([-LI.overEnds.x, z], [LI.overEnds.x, z])
        const hy = (HS.bottom + HS.top) / 2, hh = HS.top - HS.bottom
        const housingMat = new THREE.MeshStandardMaterial({ color: HS.colour, metalness: 0.5, roughness: 0.5 })
        boxes([
            ...courtLights.map(([x, z]) => [x, hy, z, HS.court, hh, HS.court]),
            ...standLights.map(([x, z]) => [x, hy, z, HS.stands, hh, HS.stands]),
        ], housingMat)
        boxes([
            ...courtLights.map(([x, z]) => [x, HS.bottom - 0.01, z, HS.court - 0.06, 0.02, HS.court - 0.06]),
            ...standLights.map(([x, z]) => [x, HS.bottom - 0.01, z, HS.stands - 0.06, 0.02, HS.stands - 0.06]),
        ], glowing(LI.lens, 4))
        boxes([...courtLights, ...standLights].map(([x, z]) => [x, (HS.top + BRG.at) / 2, z, 0.04, BRG.at - HS.top, 0.04]), darkMetal)

        // ---------- ball ----------
        const BA = P.ball
        const BR2 = BA.displayRadius
        const ballTex = new THREE.CanvasTexture(ballCanvas())
        ballTex.colorSpace = THREE.SRGBColorSpace
        const ball = new THREE.Mesh(
            new THREE.SphereGeometry(BR2, 48, 32),
            new THREE.MeshPhysicalMaterial({ map: ballTex, bumpMap: ballTex, bumpScale: 0.4, roughness: 0.72, sheen: 0.5, sheenColor: new THREE.Color("#ffb08a") })
        )
        ball.castShadow = true
        scene.add(ball)
        const pos = new THREE.Vector3(BA.rest[0], 0, BA.rest[1])

        // the marks on the floor arrive once their images load
        Promise.all([loadImage("/design/signature.png"), loadImage("/design/hope-logo.svg"), loadImage("/design/nbbf.png")]).then(([sig, logo, nbbf]) => {
            if (disposed) return
            floorTex.image = floorCanvas({ sig, logo, nbbf }, floorPx)
            floorTex.needsUpdate = true
        })

        // ---------- post processing: ambient occlusion and glow ----------
        const composer = new EffectComposer(renderer)
        composer.addPass(new RenderPass(scene, camera))
        let gtao = null
        if (high) {
            gtao = new GTAOPass(scene, camera, 1, 1)
            gtao.blendIntensity = 0.85
            gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.2, scale: 1, samples: 12 })
            composer.addPass(gtao)
        }
        const GL = LT.glow
        composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), high ? GL.strength : GL.strengthOnPhones, GL.radius, GL.threshold))
        composer.addPass(new OutputPass())

        // ---------- the sweep onto the court, on a tap ----------
        const from = { p: new THREE.Vector3(), t: new THREE.Vector3() }
        const to = { p: new THREE.Vector3(), t: new THREE.Vector3() }
        let sweep = null
        sweepRef.current = (intoCourt) => {
            const goal = intoCourt ? CAM.courtside : start
            from.p.copy(camera.position); from.t.copy(controls.target)
            to.p.set(...goal.position); to.t.set(...goal.target)
            sweep = { t0: clock.elapsedTime, dur: CAM.sweepSeconds, intoCourt }
            controls.enabled = false
            controls.autoRotate = false
            controls.minDistance = Math.min(OB.minDistanceCourtside, controls.minDistance)
            // standing courtside looks almost level, so let the view drop to eye height
            controls.maxPolarAngle = intoCourt ? 1.55 : OB.maxPolar
            setMoved(true)
        }
        const mid = new THREE.Vector3()

        // ---------- pointing at a section ----------
        const ray = new THREE.Raycaster()
        ray.layers.set(1)
        const ndc = new THREE.Vector2()
        let downAt = null
        const pick = (e) => {
            const r = renderer.domElement.getBoundingClientRect()
            ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
            ray.setFromCamera(ndc, camera)
            const hit = ray.intersectObjects(pickers, false)[0]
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
            const dist = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1])
            downAt = null
            if (dist > 6) return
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
            composer.setSize(w, h)
            camera.aspect = w / h
            camera.updateProjectionMatrix()
        }
        fit()
        window.addEventListener("resize", fit)

        const v = new THREE.Vector3()
        const clock = new THREE.Clock()
        const black = new THREE.Color(0x000000)
        const onColor = new THREE.Color(ON)
        let frames = 0, slow = 0, raf
        const tick = () => {
            const dt = Math.min(clock.getDelta(), 0.05)
            const t = clock.elapsedTime
            // after warm up, fall back to the still image if most frames are slow
            if (frames < 100) { frames++; if (frames > 10 && dt > 0.045) slow++; if (frames === 100 && slow > 50) { setMode("still"); return } }

            if (sweep) {
                const k = Math.min(1, (t - sweep.t0) / sweep.dur)
                const e = ease(k)
                // arc over the court: lift through a point above the midway line
                mid.lerpVectors(from.p, to.p, 0.5)
                mid.y = Math.max(from.p.y, to.p.y) + 3
                const a = 1 - e
                camera.position.set(
                    a * a * from.p.x + 2 * a * e * mid.x + e * e * to.p.x,
                    a * a * from.p.y + 2 * a * e * mid.y + e * e * to.p.y,
                    a * a * from.p.z + 2 * a * e * mid.z + e * e * to.p.z,
                )
                controls.target.lerpVectors(from.t, to.t, e)
                camera.lookAt(controls.target)
                if (k >= 1) {
                    controls.minDistance = sweep.intoCourt ? OB.minDistanceCourtside : OB.minDistance
                    controls.enabled = true
                    sweep = null
                }
            } else {
                controls.update()
            }

            const id = hoverRef.current
            for (const [sid, mat] of Object.entries(sectionMats)) {
                const on = sid === id
                mat.emissive.copy(on ? onColor : black)
                mat.emissiveIntensity = on ? 0.55 : 0
            }
            const s = SECTIONS.find(x => x.id === id)
            const goal = v.set(...(s ? [s.ball[0], 0, s.ball[1]] : [BA.rest[0], 0, BA.rest[1]]))
            pos.lerp(goal, 1 - Math.exp(-dt * 4))
            const ph = (t % BA.bouncePeriod) / BA.bouncePeriod
            const hgt = BA.bounceHeight * 4 * ph * (1 - ph)
            const sq = ph < 0.06 || ph > 0.94 ? 0.86 : 1
            ball.position.set(pos.x, floorY + BR2 * sq + hgt, pos.z)
            ball.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))
            ball.rotation.x += dt * 2.4

            composer.render()

            const rect = el.getBoundingClientRect()
            for (const sec of SECTIONS) {
                const node = labelEls.current[sec.id]
                if (!node) continue
                v.set(...sec.anchor).project(camera)
                const off = v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1
                node.style.opacity = off ? "0" : "1"
                node.style.transform = `translate(${(v.x * 0.5 + 0.5) * rect.width}px, ${(-v.y * 0.5 + 0.5) * rect.height}px) translate(-50%, -50%)`
            }
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)

        return () => {
            disposed = true
            sweepRef.current = null
            cancelAnimationFrame(raf)
            window.removeEventListener("resize", fit)
            renderer.domElement.removeEventListener("pointermove", onMove)
            renderer.domElement.removeEventListener("pointerdown", onDown)
            renderer.domElement.removeEventListener("pointerup", onUp)
            controls.dispose()
            composer.dispose?.()
            gtao?.dispose?.()
            renderer.dispose()
            pmrem.dispose()
            scene.traverse(o => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach(mm => { mm.map?.dispose?.(); mm.dispose?.() }) })
            renderer.domElement.remove()
        }
        // goTo only reads refs and stable setters
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode])

    const toggleSweep = () => {
        if (!sweepRef.current) return
        const next = !courtside
        sweepRef.current(next)
        setCourtside(next)
    }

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
                        {s.label}
                    </Link>
                ))}
            </nav>
            {mode === "3d" && (
                <button type="button" className={`ar-play${courtside ? " is-in" : ""}`} onClick={toggleSweep} aria-label={courtside ? "Back to the stands" : "Walk onto the court"}>
                    <span className="ar-play-icon" aria-hidden="true">
                        {courtside
                            ? <svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg>
                            : <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>}
                    </span>
                    <span>{courtside ? "Back to the stands" : "Courtside"}</span>
                </button>
            )}
            {mode === "3d" && !moved && <p className="ar-hint">Drag to look around. Pick a section.</p>}
            <header className="c3-name">
                <h1>Jesse <span>Adamu</span></h1>
                <p>The arena{mode === "still" ? " (still image on this device)" : ""}</p>
            </header>
            <FloatMenu />
        </main>
    )
}
