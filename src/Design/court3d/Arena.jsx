import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js"
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js"
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js"
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js"
import { woodCanvas, ballCanvas, loadImage, hasWebGL } from "./Court3D"
import FloatMenu from "../FloatMenu"
import "../../css/design.css"
import "./court3d.css"

// An arena you can turn around. Each lower seating section is a menu item.
// Everything is drawn in code, apart from Jesse's signature, the HOPE logo and his own photo.

const L = 28.65
const W = 15.24
const HL = L / 2, HW = W / 2
const ROWS = 12, ROW_D = 0.85, ROW_H = 0.42
const UP_ROWS = 11, UP_D = 0.8, UP_H = 0.55
const SEAT_GAP = 0.56

const SECTIONS = [
    { id: "creative", label: "Creative", to: "/design/creative", c: [-9.6, -(HW + 4)], n: [0, -1], len: 9.2, ball: [-9.6, -(HW + 1.3)] },
    { id: "home", label: "Home", to: "/design/home", c: [0, -(HW + 4)], n: [0, -1], len: 9.2, ball: [0, -(HW + 1.3)] },
    { id: "software", label: "Software", to: "/design/software", c: [9.6, -(HW + 4)], n: [0, -1], len: 9.2, ball: [9.6, -(HW + 1.3)] },
    { id: "hope", label: "The HOPE Project", to: "/design/hope", c: [-(HL + 4.5), 0], n: [-1, 0], len: 21, ball: [-(HL + 1.6), 4.6] },
    { id: "about", label: "About", to: "/design/home#about", c: [HL + 4.5, 0], n: [1, 0], len: 21, ball: [HL + 1.6, -4.6] },
    { id: "contact", label: "Contact", to: "/design/home#contact", c: [0, HW + 4], n: [0, 1], len: 29, ball: [0, HW + 1.3] },
]
const REST = [-3.4, 2.6]
const ON = "#ff5a1f"

function noiseCanvas(size, base, spread, specks = 0) {
    const c = document.createElement("canvas")
    c.width = c.height = size
    const g = c.getContext("2d")
    const img = g.createImageData(size, size)
    for (let i = 0; i < size * size; i++) {
        const v = base + (Math.random() - 0.5) * spread
        img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
        img.data[i * 4 + 3] = 255
    }
    g.putImageData(img, 0, 0)
    for (let i = 0; i < specks; i++) {
        g.fillStyle = `rgba(${Math.random() < 0.5 ? "0,0,0" : "255,255,255"},${0.05 + Math.random() * 0.08})`
        g.beginPath(); g.arc(Math.random() * size, Math.random() * size, 1 + Math.random() * 5, 0, Math.PI * 2); g.fill()
    }
    return c
}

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

// the LED ring on the front of the upper bowl
function ribbonCanvas(logo) {
    const c = document.createElement("canvas")
    c.width = 2048; c.height = 96
    const g = c.getContext("2d")
    g.fillStyle = "#0b0b0c"; g.fillRect(0, 0, 2048, 96)
    for (let i = 0; i < 4; i++) {
        const x0 = i * 512
        if (i % 2 === 0) {
            g.fillStyle = "#ff5a1f"; g.fillRect(x0, 0, 512, 96)
            g.fillStyle = "#0d0c0b"; g.font = "bold 54px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"
            g.fillText("THE HOPE PROJECT", x0 + 256, 50)
        } else if (logo) {
            const h = 70, w = h * logo.width / logo.height
            g.drawImage(logo, x0 + 256 - w / 2, 13, w, h)
        }
    }
    return c
}

// a stadium seat: pan, tilted back and stem, facing local +z
function seatGeometry() {
    const pan = new THREE.BoxGeometry(0.46, 0.07, 0.42); pan.translate(0, 0.44, 0.02)
    const back = new THREE.BoxGeometry(0.46, 0.5, 0.06); back.rotateX(-0.18); back.translate(0, 0.7, -0.2)
    const stem = new THREE.BoxGeometry(0.06, 0.4, 0.06); stem.translate(0, 0.2, -0.05)
    return mergeGeometries([pan, back, stem])
}

export default function Arena() {
    const mount = useRef(null)
    const labelEls = useRef({})
    const hoverRef = useRef(null)
    const [hover, setHover] = useState(null)
    const [mode, setMode] = useState(() => (hasWebGL() ? "3d" : "still"))
    const [moved, setMoved] = useState(false)
    const [still, setStill] = useState(null)
    const navigate = useNavigate()

    useEffect(() => {
        if (mode !== "still") return
        let on = true
        loadImage("/design/signature.png").then(sig => { if (on) setStill(woodCanvas(sig, { grain: true }).toDataURL("image/jpeg", 0.85)) })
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

        let renderer
        try {
            renderer = new THREE.WebGLRenderer({ antialias: !high, powerPreference: "high-performance" })
        } catch { setMode("still"); return }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, high ? 1.5 : 1.25))
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 0.95
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.shadowMap.enabled = high
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        el.appendChild(renderer.domElement)
        const aniso = renderer.capabilities.getMaxAnisotropy()

        const scene = new THREE.Scene()
        scene.background = new THREE.Color("#0c0d10")
        scene.fog = new THREE.Fog("#0c0d10", 48, 95)
        const pmrem = new THREE.PMREMGenerator(renderer)
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
        scene.environmentIntensity = 0.55

        const camera = new THREE.PerspectiveCamera(narrow ? 60 : 44, 1, 0.1, 220)
        camera.position.set(narrow ? -13 : -17, narrow ? 15 : 12.5, narrow ? 24 : 21)

        const controls = new OrbitControls(camera, renderer.domElement)
        controls.target.set(0, 0.5, 0)
        controls.enableDamping = true
        controls.dampingFactor = 0.07
        controls.enablePan = false
        controls.minDistance = 13
        controls.maxDistance = narrow ? 34 : 30
        controls.minPolarAngle = 0.3
        controls.maxPolarAngle = 1.25
        controls.autoRotate = true
        controls.autoRotateSpeed = 0.3
        controls.addEventListener("start", () => { controls.autoRotate = false; setMoved(true) })

        // ---------- materials ----------
        const concreteTex = new THREE.CanvasTexture(noiseCanvas(256, 128, 46, 260))
        concreteTex.wrapS = concreteTex.wrapT = THREE.RepeatWrapping
        concreteTex.repeat.set(6, 6)
        const concrete = new THREE.MeshStandardMaterial({ color: "#8b8e92", roughness: 0.92, roughnessMap: concreteTex, bumpMap: concreteTex, bumpScale: 0.6 })
        const darkConcrete = new THREE.MeshStandardMaterial({ color: "#4b4e53", roughness: 0.95, roughnessMap: concreteTex })
        const metal = new THREE.MeshStandardMaterial({ color: "#c9ced4", metalness: 0.9, roughness: 0.28 })
        const blackMetal = new THREE.MeshStandardMaterial({ color: "#17191d", metalness: 0.6, roughness: 0.45 })
        const glass = new THREE.MeshPhysicalMaterial({ color: "#dfe9ef", roughness: 0.04, transparent: true, opacity: 0.18, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide })

        // ---------- lights ----------
        scene.add(new THREE.HemisphereLight("#fff6ea", "#1b1713", 0.35))
        const key = new THREE.DirectionalLight("#fff3e2", 1.3)
        key.position.set(9, 30, 7)
        key.castShadow = high
        key.shadow.mapSize.set(2048, 2048)
        Object.assign(key.shadow.camera, { left: -22, right: 22, top: 16, bottom: -16, near: 5, far: 60 })
        key.shadow.bias = -0.0004
        key.shadow.normalBias = 0.03
        key.shadow.radius = 4
        scene.add(key)
        for (const [x, z] of [[-10, -4.5], [10, -4.5], [-10, 4.5], [10, 4.5]]) {
            const sp = new THREE.SpotLight("#fff1dc", 130, 60, 0.5, 0.85, 1.6)
            sp.position.set(x, 23, z)
            sp.target.position.set(x * 0.6, 0, z * 0.6)
            scene.add(sp, sp.target)
        }

        // ---------- building ----------
        const shell = new THREE.Mesh(new THREE.BoxGeometry(92, 32, 78), new THREE.MeshStandardMaterial({ color: "#16181c", side: THREE.BackSide, roughness: 1 }))
        shell.position.y = 13
        scene.add(shell)
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(92, 78), new THREE.MeshStandardMaterial({ color: "#2b2d31", roughness: 0.85, roughnessMap: concreteTex }))
        ground.rotation.x = -Math.PI / 2
        ground.position.y = -0.01
        ground.receiveShadow = true
        scene.add(ground)

        // ceiling truss and light banks
        const ceiling = new THREE.Group()
        const trussGeo = new THREE.BoxGeometry(1, 0.35, 0.35)
        for (let i = -4; i <= 4; i++) {
            const a = new THREE.Mesh(trussGeo, blackMetal); a.scale.x = 70; a.position.set(0, 26, i * 7); ceiling.add(a)
        }
        for (let i = -5; i <= 5; i++) {
            const b = new THREE.Mesh(trussGeo, blackMetal); b.scale.x = 60; b.rotation.y = Math.PI / 2; b.position.set(i * 7, 25.7, 0); ceiling.add(b)
        }
        const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.7, 4.3), toneMapped: false })
        const lampGeo = new THREE.BoxGeometry(2.6, 0.12, 0.7)
        for (const x of [-17.5, -10.5, -3.5, 3.5, 10.5, 17.5]) {
            for (const z of [-7, 7]) {
                const lamp = new THREE.Mesh(lampGeo, lampMat); lamp.position.set(x, 25.5, z); ceiling.add(lamp)
            }
        }
        scene.add(ceiling)

        // ---------- court ----------
        const courtW = high ? 4096 : 2048
        const courtTex = new THREE.CanvasTexture(woodCanvas(null, { width: courtW, grain: true }))
        courtTex.colorSpace = THREE.SRGBColorSpace
        courtTex.anisotropy = aniso
        const court = new THREE.Mesh(
            new THREE.PlaneGeometry(L, W),
            new THREE.MeshPhysicalMaterial({ map: courtTex, bumpMap: courtTex, bumpScale: 0.15, roughness: 0.62, clearcoat: 0.22, clearcoatRoughness: 0.45, envMapIntensity: 0.45 })
        )
        court.rotation.x = -Math.PI / 2
        court.position.y = 0.07
        court.receiveShadow = true
        scene.add(court)
        const apronTop = new THREE.MeshPhysicalMaterial({ color: "#b98149", roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.45, envMapIntensity: 0.45 })
        const apronSide = new THREE.MeshStandardMaterial({ color: "#2a1b10" })
        const apron = new THREE.Mesh(new THREE.BoxGeometry(L + 5, 0.12, W + 4), [apronSide, apronSide, apronTop, apronSide, apronSide, apronSide])
        apron.receiveShadow = true
        scene.add(apron)

        // ---------- hoops ----------
        const white = new THREE.MeshStandardMaterial({ color: "#eef0f2", roughness: 0.35, metalness: 0.1 })
        const pad = new THREE.MeshStandardMaterial({ color: "#0f5a3a", roughness: 0.7 })
        const rimMat = new THREE.MeshStandardMaterial({ color: "#ff5a1f", roughness: 0.35, metalness: 0.5 })
        const netMat = new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true, transparent: true, opacity: 0.75 })
        const lineMat = new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true })
        for (const sgn of [-1, 1]) {
            const g = new THREE.Group()
            const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 1.7), pad); base.position.set(sgn * 3.0, 0.5, 0)
            const pole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.5, 0.28), pad); pole.position.set(sgn * 2.65, 2.6, 0)
            const arm = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.18, 0.18), white); arm.position.set(sgn * 1.5, 3.85, 0)
            const board = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, 1.8), glass); board.position.set(sgn * 0.355, 3.42, 0)
            const edge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.09, 1.84), lineMat); edge.position.copy(board.position)
            const square = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.59), lineMat); square.position.set(sgn * 0.33, 3.25, 0)
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 10, 32), rimMat)
            rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.05, 0)
            const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.14, 0.42, 14, 3, true), netMat)
            net.position.set(0, 2.83, 0)
            for (const m of [base, pole, arm, rim]) { m.castShadow = high; m.receiveShadow = true }
            g.add(base, pole, arm, board, edge, square, rim, net)
            g.position.set(sgn * (HL - 1.575), 0, 0)
            scene.add(g)
        }

        // ---------- seating ----------
        const seatGeo = seatGeometry()
        const stepGeo = new THREE.BoxGeometry(1, 1, 1)
        const railGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 8)
        const postGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6)
        const sectionMeshes = []
        const anchors = {}
        const tmpM = new THREE.Matrix4(), tmpS = new THREE.Vector3(), tmpC = new THREE.Color()
        const upAxis = new THREE.Vector3(0, 1, 0)

        // one block of seats: rows climb away from the court along n, starting at centre c
        const addBlock = ({ c, n, len, rows, d, h, y0, color, id }) => {
            const nV = new THREE.Vector3(n[0], 0, n[1]).normalize()
            const tV = new THREE.Vector3(-nV.z, 0, nV.x)
            const cV = new THREE.Vector3(c[0], 0, c[1])
            const perRow = Math.max(1, Math.floor(len / SEAT_GAP))
            const q = new THREE.Quaternion().setFromAxisAngle(upAxis, Math.atan2(-nV.x, -nV.z))
            const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 })
            const seats = new THREE.InstancedMesh(seatGeo, mat, perRow * rows)
            const steps = new THREE.InstancedMesh(stepGeo, concrete, rows + 1)
            let k = 0
            for (let r = 0; r < rows; r++) {
                const rowC = cV.clone().addScaledVector(nV, r * d + d / 2)
                const y = y0 + (r + 1) * h
                tmpM.compose(rowC.clone().setY(y / 2), q, tmpS.set(len + 1.4, y, d))
                steps.setMatrixAt(r, tmpM)
                for (let i = 0; i < perRow; i++) {
                    const p = rowC.clone().addScaledVector(tV, (i - (perRow - 1) / 2) * SEAT_GAP).addScaledVector(nV, 0.05).setY(y)
                    tmpM.compose(p, q, tmpS.set(1, 1, 1))
                    seats.setMatrixAt(k, tmpM)
                    tmpC.set(color).offsetHSL(0, 0, (Math.random() - 0.5) * 0.04)
                    seats.setColorAt(k, tmpC)
                    k++
                }
            }
            // back wall of the block
            const back = cV.clone().addScaledVector(nV, rows * d + 0.3)
            const wallH = y0 + rows * h + 1.2
            tmpM.compose(back.setY(wallH / 2), q, tmpS.set(len + 1.4, wallH, 0.6))
            steps.setMatrixAt(rows, tmpM)
            steps.receiveShadow = true
            seats.receiveShadow = true
            seats.userData.id = id
            scene.add(steps, seats)

            // metal rail and glass along the front edge
            const holder = new THREE.Group()
            holder.position.copy(cV).addScaledVector(nV, -0.1).setY(y0 + 0.95)
            holder.quaternion.copy(q)
            const top = new THREE.Mesh(railGeo, metal)
            top.scale.y = len + 1.2
            top.rotation.z = Math.PI / 2
            holder.add(top)
            const pane = new THREE.Mesh(new THREE.PlaneGeometry(len + 1.2, 0.85), glass)
            pane.position.y = -0.45
            holder.add(pane)
            const posts = Math.ceil((len + 1.2) / 1.5)
            for (let i = 0; i <= posts; i++) {
                const post = new THREE.Mesh(postGeo, metal)
                post.position.set((i / posts - 0.5) * (len + 1.2), -0.47, 0)
                holder.add(post)
            }
            scene.add(holder)
            return { seats, centre: cV.clone().addScaledVector(nV, rows * d * 0.5).setY(y0 + rows * h * 0.55 + 1.4) }
        }

        // lower bowl: the six menu sections
        for (const s of SECTIONS) {
            const b = addBlock({ c: s.c, n: s.n, len: s.len, rows: ROWS, d: ROW_D, h: ROW_H, y0: 0.2, color: "#13704a", id: s.id })
            sectionMeshes.push(b.seats)
            anchors[s.id] = b.centre
        }
        // lower bowl corners, not part of the menu
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
            addBlock({ c: [sx * (HL + 3.6), sz * (HW + 3.2)], n: [sx, sz], len: 6.2, rows: ROWS, d: ROW_D, h: ROW_H, y0: 0.2, color: "#0e5b3c", id: null })
        }
        // upper bowl, set back behind a concourse and steeper
        const upY = 0.2 + ROWS * ROW_H + 1.6
        const innerZ = HW + 4 + ROWS * ROW_D + 0.6
        const innerX = HL + 4.5 + ROWS * ROW_D + 0.6
        const sideBack = innerZ + 2.4
        const endBack = innerX + 2.4
        const upRows = high ? UP_ROWS : 7
        for (const u of [
            { c: [0, -sideBack], n: [0, -1], len: 2 * endBack - 2 },
            { c: [0, sideBack], n: [0, 1], len: 2 * endBack - 2 },
            { c: [-endBack, 0], n: [-1, 0], len: 2 * sideBack - 2 },
            { c: [endBack, 0], n: [1, 0], len: 2 * sideBack - 2 },
        ]) addBlock({ ...u, rows: upRows, d: UP_D, h: UP_H, y0: upY, color: "#2c3038", id: null })

        // concourse slabs between the bowls
        for (const sgn of [-1, 1]) {
            const a = new THREE.Mesh(new THREE.BoxGeometry(2 * endBack, 0.3, sideBack - innerZ + 0.4), darkConcrete)
            a.position.set(0, upY - 0.15, sgn * (innerZ + (sideBack - innerZ) / 2)); scene.add(a)
            const b = new THREE.Mesh(new THREE.BoxGeometry(endBack - innerX + 0.4, 0.3, 2 * innerZ), darkConcrete)
            b.position.set(sgn * (innerX + (endBack - innerX) / 2), upY - 0.15, 0); scene.add(b)
        }

        // LED ribbon facing the court, on the front of the upper bowl
        const ribbonMats = []
        for (const f of [
            { pos: [0, upY + 0.55, -sideBack + 0.2], ry: 0, w: 2 * endBack },
            { pos: [0, upY + 0.55, sideBack - 0.2], ry: Math.PI, w: 2 * endBack },
            { pos: [-endBack + 0.2, upY + 0.55, 0], ry: Math.PI / 2, w: 2 * sideBack },
            { pos: [endBack - 0.2, upY + 0.55, 0], ry: -Math.PI / 2, w: 2 * sideBack },
        ]) {
            const m = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })
            ribbonMats.push({ m, w: f.w })
            const rb = new THREE.Mesh(new THREE.PlaneGeometry(f.w, 0.9), m)
            rb.position.set(...f.pos)
            rb.rotation.y = f.ry
            scene.add(rb)
        }

        // ---------- courtside boards with his own branding ----------
        const boardMats = []
        for (let k = 0; k < 4; k++) boardMats.push(new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }))
        const boardGeo = new THREE.BoxGeometry(2.6, 0.62, 0.12)
        const boardSpots = [
            [-9, -(HW + 1.0), 0], [-3, -(HW + 1.0), 0], [3, -(HW + 1.0), 0], [9, -(HW + 1.0), 0],
            [-9, HW + 1.0, Math.PI], [-3, HW + 1.0, Math.PI], [3, HW + 1.0, Math.PI], [9, HW + 1.0, Math.PI],
            [-(HL + 1.4), -5, Math.PI / 2], [-(HL + 1.4), 5, Math.PI / 2], [HL + 1.4, -5, -Math.PI / 2], [HL + 1.4, 5, -Math.PI / 2],
        ]
        boardSpots.forEach(([x, z, ry], i) => {
            const b = new THREE.Mesh(boardGeo, boardMats[i % 4])
            b.position.set(x, 0.37, z)
            b.rotation.y = ry
            b.castShadow = high
            scene.add(b)
        })
        Promise.all([loadImage("/design/hope-logo.svg"), loadImage("/design/signature.png")]).then(([logo, sig]) => {
            if (disposed) return
            for (let k = 0; k < 4; k++) {
                const tex = new THREE.CanvasTexture(boardCanvas(k, logo, sig))
                tex.colorSpace = THREE.SRGBColorSpace
                boardMats[k].map = tex
                boardMats[k].color.setScalar(0.85)
                boardMats[k].needsUpdate = true
            }
            const ribbon = ribbonCanvas(logo)
            for (const { m, w } of ribbonMats) {
                const t = new THREE.CanvasTexture(ribbon)
                t.colorSpace = THREE.SRGBColorSpace
                t.wrapS = THREE.RepeatWrapping
                t.repeat.set(Math.max(1, Math.round(w / 20)), 1)
                m.map = t; m.color.setScalar(0.9); m.needsUpdate = true
            }
            if (sig) {
                courtTex.image = woodCanvas(sig, { width: courtW, grain: true })
                courtTex.needsUpdate = true
            }
        })

        // ---------- jumbotron with his photo ----------
        const jumbo = new THREE.Group()
        jumbo.position.set(0, 15.5, 0)
        jumbo.add(new THREE.Mesh(new THREE.BoxGeometry(8.6, 5.2, 8.6), blackMetal))
        const photo = new THREE.TextureLoader().load("/design/jumbotron.jpg")
        photo.colorSpace = THREE.SRGBColorSpace
        photo.anisotropy = aniso
        const screenMat = new THREE.MeshBasicMaterial({ map: photo, toneMapped: false, color: new THREE.Color(0.9, 0.9, 0.9) })
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2
            const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.9, 4.44), screenMat)
            scr.position.set(Math.sin(a) * 4.32, 0, Math.cos(a) * 4.32)
            scr.rotation.y = a
            jumbo.add(scr)
        }
        const lowRing = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.5, 48, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.8, 0.25), toneMapped: false, side: THREE.DoubleSide }))
        lowRing.position.y = -3
        jumbo.add(lowRing)
        for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 8, 6), blackMetal)
            cable.position.set(x, 6.6, z)
            jumbo.add(cable)
        }
        scene.add(jumbo)

        // ---------- ball ----------
        const R = 0.6
        const ballTex = new THREE.CanvasTexture(ballCanvas())
        ballTex.colorSpace = THREE.SRGBColorSpace
        const ball = new THREE.Mesh(
            new THREE.SphereGeometry(R, 48, 32),
            new THREE.MeshPhysicalMaterial({ map: ballTex, bumpMap: ballTex, bumpScale: 0.4, roughness: 0.72, sheen: 0.5, sheenColor: new THREE.Color("#ffb08a") })
        )
        ball.castShadow = true
        scene.add(ball)
        const pos = new THREE.Vector3(REST[0], 0, REST[1])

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
        composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), high ? 0.28 : 0.2, 0.45, 0.97))
        composer.addPass(new OutputPass())

        // ---------- pointing at a section ----------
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
            controls.update()

            const id = hoverRef.current
            for (const mesh of sectionMeshes) {
                const on = mesh.userData.id === id
                mesh.material.emissive.copy(on ? onColor : black)
                mesh.material.emissiveIntensity = on ? 0.6 : 0
            }
            const s = SECTIONS.find(x => x.id === id)
            const goal = v.set(...(s ? [s.ball[0], 0, s.ball[1]] : [REST[0], 0, REST[1]]))
            pos.lerp(goal, 1 - Math.exp(-dt * 4))
            const period = 0.62
            const ph = (t % period) / period
            const hgt = 3 * 4 * ph * (1 - ph)
            const sq = ph < 0.06 || ph > 0.94 ? 0.86 : 1
            ball.position.set(pos.x, 0.07 + R * sq + hgt, pos.z)
            ball.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))
            ball.rotation.x += dt * 2.4
            jumbo.rotation.y += dt * 0.07

            composer.render()

            const rect = el.getBoundingClientRect()
            for (const sec of SECTIONS) {
                const node = labelEls.current[sec.id]
                if (!node) continue
                v.copy(anchors[sec.id]).project(camera)
                node.style.opacity = v.z > 1 ? "0" : "1"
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
            {mode === "3d" && !moved && <p className="ar-hint">Drag to look around. Pick a section.</p>}
            <header className="c3-name">
                <h1>Jesse <span>Adamu</span></h1>
                <p>The arena{mode === "still" ? " (still image on this device)" : ""}</p>
            </header>
            <FloatMenu />
        </main>
    )
}
