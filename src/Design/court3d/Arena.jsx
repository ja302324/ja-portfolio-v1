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
import P from "./arenaParts.json"
import FloatMenu from "../FloatMenu"
import "../../css/design.css"
import "./court3d.css"

// An arena you can turn around, built at real scale from arenaParts.json.
// Each lower bowl block is a menu item. Everything is drawn in code, apart from
// Jesse's signature, the HOPE logo and his own photo.

const C = P.court
const L = C.length, W = C.width, HL = L / 2, HW = W / 2
const LB = P.lowerBowl, UB = P.upperBowl
const FRONT_SIDE = HW + LB.frontOffsetSide
const FRONT_END = HL + LB.frontOffsetEnd
const COURT_OPTS = { courtLength: L, courtWidth: W, grain: true }

// where each side of the bowl starts and which way it climbs
const SIDES = {
    far: { at: (a) => [a, -FRONT_SIDE], n: [0, -1], ball: (a, out) => [a, -(HW + out)] },
    near: { at: (a) => [a, FRONT_SIDE], n: [0, 1], ball: (a, out) => [a, HW + out] },
    left: { at: (a) => [-FRONT_END, a], n: [-1, 0], ball: (a, out) => [-(HL + out), a] },
    right: { at: (a) => [FRONT_END, a], n: [1, 0], ball: (a, out) => [HL + out, a] },
}
const SECTIONS = LB.sections.map(s => ({
    ...s,
    c: SIDES[s.side].at(s.centre),
    n: SIDES[s.side].n,
    ballAt: SIDES[s.side].ball(s.ball[0], s.ball[1]),
}))
const REST = [-3.4, 2.6]
const ON = "#ff5a1f"
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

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
    c.width = 1024; c.height = Math.round(1024 * P.courtsideBoards.height / P.courtsideBoards.width)
    const H = c.height
    const g = c.getContext("2d")
    const orange = kind % 2 === 1
    g.fillStyle = orange ? "#ff5a1f" : "#0d0c0b"
    g.fillRect(0, 0, 1024, H)
    if (kind === 0 && logo) {
        const h = H * 0.68, w = h * logo.width / logo.height
        g.drawImage(logo, 512 - w / 2, (H - h) / 2, w, h)
    } else if (kind === 1 && sig) {
        const h = H * 0.85, w = h * sig.width / sig.height
        g.filter = "invert(1)"
        g.drawImage(sig, 512 - w / 2, (H - h) / 2, w, h)
        g.filter = "none"
    } else {
        g.fillStyle = orange ? "#0d0c0b" : "#ffffff"
        g.font = `bold ${Math.round(H * 0.42)}px sans-serif`
        g.textAlign = "center"; g.textBaseline = "middle"
        g.fillText(kind === 2 ? "JESSE ADAMU" : "@HOPEPROJECTHQ", 512, H / 2 + 4)
    }
    return c
}

// the ribbon board on the front of the upper bowl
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
    const S = P.seat
    const pan = new THREE.BoxGeometry(S.width, 0.07, S.depth); pan.translate(0, S.panHeight, 0.02)
    const back = new THREE.BoxGeometry(S.width, S.backHeight, 0.06); back.rotateX(-S.backTilt); back.translate(0, S.panHeight + S.backHeight / 2 + 0.01, -S.depth / 2)
    const stem = new THREE.BoxGeometry(0.06, S.panHeight - 0.04, 0.06); stem.translate(0, (S.panHeight - 0.04) / 2, -0.05)
    return mergeGeometries([pan, back, stem])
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
        loadImage("/design/signature.png").then(sig => { if (on) setStill(woodCanvas(sig, COURT_OPTS).toDataURL("image/jpeg", 0.85)) })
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
        scene.fog = new THREE.Fog("#0c0d10", 48, 95)
        const pmrem = new THREE.PMREMGenerator(renderer)
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
        scene.environmentIntensity = 0.55

        const start = narrow ? CAM.startOnPhones : CAM.start
        const camera = new THREE.PerspectiveCamera(narrow ? CAM.fovOnPhones : CAM.fov, 1, 0.1, 220)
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
        const concreteTex = new THREE.CanvasTexture(noiseCanvas(256, 128, 46, 260))
        concreteTex.wrapS = concreteTex.wrapT = THREE.RepeatWrapping
        concreteTex.repeat.set(6, 6)
        const concrete = new THREE.MeshStandardMaterial({ color: "#8b8e92", roughness: 0.92, roughnessMap: concreteTex, bumpMap: concreteTex, bumpScale: 0.6 })
        const darkConcrete = new THREE.MeshStandardMaterial({ color: "#4b4e53", roughness: 0.95, roughnessMap: concreteTex })
        const metal = new THREE.MeshStandardMaterial({ color: "#c9ced4", metalness: 0.9, roughness: 0.28 })
        const blackMetal = new THREE.MeshStandardMaterial({ color: "#17191d", metalness: 0.6, roughness: 0.45 })
        const glass = new THREE.MeshPhysicalMaterial({ color: "#dfe9ef", roughness: 0.04, transparent: true, opacity: 0.18, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide })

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

        // ---------- building ----------
        const B = P.building
        const shell = new THREE.Mesh(new THREE.BoxGeometry(B.length, B.height, B.width), new THREE.MeshStandardMaterial({ color: "#16181c", side: THREE.BackSide, roughness: 1 }))
        shell.position.y = B.height / 2 - 3
        scene.add(shell)
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(B.length, B.width), new THREE.MeshStandardMaterial({ color: "#2b2d31", roughness: 0.85, roughnessMap: concreteTex }))
        ground.rotation.x = -Math.PI / 2
        ground.position.y = -0.01
        ground.receiveShadow = true
        scene.add(ground)

        // ceiling truss and light banks
        const CE = P.ceiling
        const trussGeo = new THREE.BoxGeometry(1, CE.trussSize, CE.trussSize)
        for (let i = -4; i <= 4; i++) {
            const a = new THREE.Mesh(trussGeo, blackMetal); a.scale.x = B.length * 0.8; a.position.set(0, CE.height + 0.5, i * CE.trussSpacing); scene.add(a)
        }
        for (let i = -5; i <= 5; i++) {
            const b = new THREE.Mesh(trussGeo, blackMetal); b.scale.x = B.width * 0.8; b.rotation.y = Math.PI / 2; b.position.set(i * CE.trussSpacing, CE.height + 0.2, 0); scene.add(b)
        }
        const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.7, 4.3), toneMapped: false })
        const lampGeo = new THREE.BoxGeometry(...CE.lampBanks.size)
        for (const x of CE.lampBanks.x) for (const z of CE.lampBanks.z) {
            const lamp = new THREE.Mesh(lampGeo, lampMat); lamp.position.set(x, CE.height, z); scene.add(lamp)
        }

        // ---------- court and run off ----------
        const courtPx = high ? 4096 : 2048
        const courtTex = new THREE.CanvasTexture(woodCanvas(null, { ...COURT_OPTS, width: courtPx }))
        courtTex.colorSpace = THREE.SRGBColorSpace
        courtTex.anisotropy = aniso
        const F = C.finish
        const court = new THREE.Mesh(
            new THREE.PlaneGeometry(L, W),
            new THREE.MeshPhysicalMaterial({ map: courtTex, bumpMap: courtTex, bumpScale: 0.15, roughness: F.roughness, clearcoat: F.clearcoat, clearcoatRoughness: F.clearcoatRoughness, envMapIntensity: F.reflections })
        )
        court.rotation.x = -Math.PI / 2
        court.position.y = P.runOff.thickness / 2 + 0.01
        court.receiveShadow = true
        scene.add(court)
        const RO = P.runOff
        const runTop = new THREE.MeshPhysicalMaterial({ color: "#b98149", roughness: F.roughness, clearcoat: F.clearcoat, clearcoatRoughness: F.clearcoatRoughness, envMapIntensity: F.reflections })
        const runSide = new THREE.MeshStandardMaterial({ color: "#2a1b10" })
        const runOff = new THREE.Mesh(new THREE.BoxGeometry(L + 2 * RO.beyondBaselines, RO.thickness, W + 2 * RO.beyondSidelines), [runSide, runSide, runTop, runSide, runSide, runSide])
        runOff.receiveShadow = true
        scene.add(runOff)
        const floorY = court.position.y

        // ---------- hoops ----------
        const HP = P.hoops, BB = HP.backboard
        const white = new THREE.MeshStandardMaterial({ color: "#eef0f2", roughness: 0.35, metalness: 0.1 })
        const pad = new THREE.MeshStandardMaterial({ color: "#0f5a3a", roughness: 0.7 })
        const rimMat = new THREE.MeshStandardMaterial({ color: "#ff5a1f", roughness: 0.35, metalness: 0.5 })
        const netMat = new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true, transparent: true, opacity: 0.75 })
        const lineMat = new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true })
        for (const sgn of [-1, 1]) {
            // x measured outward from the baseline: negative is on court
            const out = (d) => sgn * (HL + d)
            const g = new THREE.Group()
            const baseX = HP.base.frontBehindBaseline + HP.base.length / 2
            const base = new THREE.Mesh(new THREE.BoxGeometry(HP.base.length, HP.base.height, HP.base.width), pad)
            base.position.set(out(baseX), floorY + HP.base.height / 2, 0)
            const poleX = HP.base.frontBehindBaseline + 0.35
            const pole = new THREE.Mesh(new THREE.BoxGeometry(HP.pole.size, HP.pole.height, HP.pole.size), pad)
            pole.position.set(out(poleX), floorY + HP.base.height + HP.pole.height / 2 - 0.4, 0)
            const boardX = -BB.faceFromBaseline
            const armLen = poleX - boardX
            const armY = floorY + BB.bottomEdge + BB.height * 0.45
            const arm = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.18, 0.18), white)
            arm.position.set(out(boardX + armLen / 2), armY, 0)
            const board = new THREE.Mesh(new THREE.BoxGeometry(BB.thickness, BB.height, BB.width), glass)
            board.position.set(out(boardX - BB.thickness / 2), floorY + BB.bottomEdge + BB.height / 2, 0)
            const edge = new THREE.Mesh(new THREE.BoxGeometry(BB.thickness + 0.02, BB.height + 0.04, BB.width + 0.04), lineMat)
            edge.position.copy(board.position)
            const sq = HP.shooterSquare
            const square = new THREE.Mesh(new THREE.BoxGeometry(0.02, sq.height, sq.width), lineMat)
            square.position.set(out(boardX - BB.thickness - 0.01), floorY + HP.rimHeight + sq.height / 2 - 0.05, 0)
            const rimX = -C.basketFromBaseline
            const rim = new THREE.Mesh(new THREE.TorusGeometry(HP.rimRadius, 0.02, 10, 32), rimMat)
            rim.rotation.x = Math.PI / 2
            rim.position.set(out(rimX), floorY + HP.rimHeight, 0)
            const net = new THREE.Mesh(new THREE.CylinderGeometry(HP.rimRadius, HP.rimRadius * 0.62, 0.42, 14, 3, true), netMat)
            net.position.set(out(rimX), floorY + HP.rimHeight - 0.22, 0)
            for (const m of [base, pole, arm, rim]) { m.castShadow = high; m.receiveShadow = true }
            g.add(base, pole, arm, board, edge, square, rim, net)
            scene.add(g)
        }

        // ---------- seating ----------
        const seatGeo = seatGeometry()
        const stepGeo = new THREE.BoxGeometry(1, 1, 1)
        const railGeo = new THREE.CylinderGeometry(P.rails.tubeRadius, P.rails.tubeRadius, 1, 8)
        const postGeo = new THREE.CylinderGeometry(0.025, 0.025, P.rails.height - 0.05, 6)
        const sectionMeshes = []
        const anchors = {}
        const tmpM = new THREE.Matrix4(), tmpS = new THREE.Vector3(), tmpC = new THREE.Color()
        const upAxis = new THREE.Vector3(0, 1, 0)

        // one block of seats: rows climb away from the court along n, starting at the front centre c
        const addBlock = ({ c, n, len, rows, d, h, y0, color, id }) => {
            const nV = new THREE.Vector3(n[0], 0, n[1]).normalize()
            const tV = new THREE.Vector3(-nV.z, 0, nV.x)
            const cV = new THREE.Vector3(c[0], 0, c[1])
            const perRow = Math.max(1, Math.floor(len / P.seat.spacing))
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
                    const p = rowC.clone().addScaledVector(tV, (i - (perRow - 1) / 2) * P.seat.spacing).addScaledVector(nV, 0.05).setY(y)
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
            holder.position.copy(cV).addScaledVector(nV, -0.1).setY(y0 + P.rails.height - 0.05)
            holder.quaternion.copy(q)
            const top = new THREE.Mesh(railGeo, metal)
            top.scale.y = len + 1.2
            top.rotation.z = Math.PI / 2
            holder.add(top)
            const pane = new THREE.Mesh(new THREE.PlaneGeometry(len + 1.2, P.rails.height - 0.15), glass)
            pane.position.y = -(P.rails.height - 0.1) / 2
            holder.add(pane)
            const posts = Math.ceil((len + 1.2) / P.rails.postSpacing)
            for (let i = 0; i <= posts; i++) {
                const post = new THREE.Mesh(postGeo, metal)
                post.position.set((i / posts - 0.5) * (len + 1.2), -(P.rails.height - 0.05) / 2, 0)
                holder.add(post)
            }
            scene.add(holder)
            return { seats, centre: cV.clone().addScaledVector(nV, rows * d * 0.5).setY(y0 + rows * h * 0.55 + 1.4) }
        }

        // lower bowl: the six menu blocks
        for (const s of SECTIONS) {
            const b = addBlock({ c: s.c, n: s.n, len: s.width, rows: LB.rows, d: LB.rowDepth, h: LB.riser, y0: LB.frontPlatform, color: LB.seatColour, id: s.id })
            sectionMeshes.push(b.seats)
            anchors[s.id] = b.centre
        }
        // lower bowl corners, not part of the menu
        const [ix, iz] = LB.corners.inset
        for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
            addBlock({ c: [cx * (FRONT_END - ix), cz * (FRONT_SIDE - iz)], n: [cx, cz], len: LB.corners.width, rows: LB.rows, d: LB.rowDepth, h: LB.riser, y0: LB.frontPlatform, color: LB.cornerSeatColour, id: null })
        }
        // concourse, then the upper bowl behind it
        const CO = P.concourse
        const upY = LB.frontPlatform + LB.rows * LB.riser + CO.raise
        const innerZ = FRONT_SIDE + LB.rows * LB.rowDepth + 0.6
        const innerX = FRONT_END + LB.rows * LB.rowDepth + 0.6
        const sideBack = innerZ + CO.width
        const endBack = innerX + CO.width
        const upRows = high ? UB.rows : UB.rowsOnPhones
        for (const u of [
            { c: [0, -sideBack], n: [0, -1], len: 2 * endBack - 2 },
            { c: [0, sideBack], n: [0, 1], len: 2 * endBack - 2 },
            { c: [-endBack, 0], n: [-1, 0], len: 2 * sideBack - 2 },
            { c: [endBack, 0], n: [1, 0], len: 2 * sideBack - 2 },
        ]) addBlock({ ...u, rows: upRows, d: UB.rowDepth, h: UB.riser, y0: upY, color: UB.seatColour, id: null })
        for (const sgn of [-1, 1]) {
            const a = new THREE.Mesh(new THREE.BoxGeometry(2 * endBack, CO.thickness, CO.width + 0.4), darkConcrete)
            a.position.set(0, upY - CO.thickness / 2, sgn * (innerZ + CO.width / 2)); scene.add(a)
            const b = new THREE.Mesh(new THREE.BoxGeometry(CO.width + 0.4, CO.thickness, 2 * innerZ), darkConcrete)
            b.position.set(sgn * (innerX + CO.width / 2), upY - CO.thickness / 2, 0); scene.add(b)
        }

        // ribbon board facing the court on the front of the upper bowl
        const RB = P.ledRibbon
        const ribbonMats = []
        const rY = upY + RB.aboveConcourse
        for (const f of [
            { pos: [0, rY, -sideBack + 0.2], ry: 0, w: 2 * endBack },
            { pos: [0, rY, sideBack - 0.2], ry: Math.PI, w: 2 * endBack },
            { pos: [-endBack + 0.2, rY, 0], ry: Math.PI / 2, w: 2 * sideBack },
            { pos: [endBack - 0.2, rY, 0], ry: -Math.PI / 2, w: 2 * sideBack },
        ]) {
            const m = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })
            ribbonMats.push({ m, w: f.w })
            const rb = new THREE.Mesh(new THREE.PlaneGeometry(f.w, RB.height), m)
            rb.position.set(...f.pos)
            rb.rotation.y = f.ry
            scene.add(rb)
        }

        // ---------- courtside boards with his own branding ----------
        const CB = P.courtsideBoards
        const boardMats = []
        for (let k = 0; k < 4; k++) boardMats.push(new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }))
        const boardGeo = new THREE.BoxGeometry(CB.width, CB.height, CB.depth)
        const boardSpots = [
            ...CB.alongSides.map(x => [x, -(HW + CB.outsideSideline), 0]),
            ...CB.alongSides.map(x => [x, HW + CB.outsideSideline, Math.PI]),
            ...CB.alongEnds.map(z => [-(HL + CB.outsideBaseline), z, Math.PI / 2]),
            ...CB.alongEnds.map(z => [HL + CB.outsideBaseline, z, -Math.PI / 2]),
        ]
        boardSpots.forEach(([x, z, ry], i) => {
            const b = new THREE.Mesh(boardGeo, boardMats[i % 4])
            b.position.set(x, floorY + CB.height / 2, z)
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
                courtTex.image = woodCanvas(sig, { ...COURT_OPTS, width: courtPx })
                courtTex.needsUpdate = true
            }
        })

        // ---------- jumbotron with his photo ----------
        const J = P.jumbotron
        const jumbo = new THREE.Group()
        jumbo.position.set(0, J.centreHeight, 0)
        jumbo.add(new THREE.Mesh(new THREE.BoxGeometry(J.body.width, J.body.height, J.body.width), blackMetal))
        const photo = new THREE.TextureLoader().load("/design/jumbotron.jpg")
        photo.colorSpace = THREE.SRGBColorSpace
        photo.anisotropy = aniso
        const screenMat = new THREE.MeshBasicMaterial({ map: photo, toneMapped: false, color: new THREE.Color(0.9, 0.9, 0.9) })
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2
            const scr = new THREE.Mesh(new THREE.PlaneGeometry(J.screen.width, J.screen.height), screenMat)
            scr.position.set(Math.sin(a) * (J.body.width / 2 + 0.02), 0, Math.cos(a) * (J.body.width / 2 + 0.02))
            scr.rotation.y = a
            jumbo.add(scr)
        }
        const lowRing = new THREE.Mesh(new THREE.CylinderGeometry(J.ringRadius, J.ringRadius, 0.5, 48, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.8, 0.25), toneMapped: false, side: THREE.DoubleSide }))
        lowRing.position.y = -J.body.height / 2 - 0.4
        jumbo.add(lowRing)
        const cableLen = CE.height - J.centreHeight - J.body.height / 2
        for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, cableLen, 6), blackMetal)
            cable.position.set(x, J.body.height / 2 + cableLen / 2, z)
            jumbo.add(cable)
        }
        scene.add(jumbo)

        // ---------- ball ----------
        const BA = P.ball
        const R = BA.displayRadius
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
        const GL = LT.glow
        composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), high ? GL.strength : GL.strengthOnPhones, GL.radius, GL.threshold))
        composer.addPass(new OutputPass())

        // ---------- the sweep into the court, on a tap ----------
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
            for (const mesh of sectionMeshes) {
                const on = mesh.userData.id === id
                mesh.material.emissive.copy(on ? onColor : black)
                mesh.material.emissiveIntensity = on ? 0.6 : 0
            }
            const s = SECTIONS.find(x => x.id === id)
            const goal = v.set(...(s ? [s.ballAt[0], 0, s.ballAt[1]] : [REST[0], 0, REST[1]]))
            pos.lerp(goal, 1 - Math.exp(-dt * 4))
            const ph = (t % BA.bouncePeriod) / BA.bouncePeriod
            const hgt = BA.bounceHeight * 4 * ph * (1 - ph)
            const sq = ph < 0.06 || ph > 0.94 ? 0.86 : 1
            ball.position.set(pos.x, floorY + R * sq + hgt, pos.z)
            ball.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))
            ball.rotation.x += dt * 2.4
            jumbo.rotation.y += dt * J.turnSpeed

            composer.render()

            const rect = el.getBoundingClientRect()
            for (const sec of SECTIONS) {
                const node = labelEls.current[sec.id]
                if (!node) continue
                v.copy(anchors[sec.id]).project(camera)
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
