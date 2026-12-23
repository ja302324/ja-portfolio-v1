// Builds public/design/models/arena-hoop.glb from the approved 3D Builds hoop ("FIBA hoop unit").
// Input: one STL per part, exported from that model in millimetres, z up, court toward -y.
// Output: metres, y up, origin at the centre of the endline, court toward +x.
// Run with: node scripts/build-arena-hoop.mjs <folder with the STL files>
import * as THREE from "three"
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js"
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js"
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { SimplifyModifier } from "three/examples/jsm/modifiers/SimplifyModifier.js"
import { readFileSync, writeFileSync } from "node:fs"

globalThis.FileReader = class {
    readAsArrayBuffer(blob) { blob.arrayBuffer().then(b => { this.result = b; this.onloadend?.() }) }
    readAsDataURL(blob) { blob.arrayBuffer().then(b => { this.result = "data:application/octet-stream;base64," + Buffer.from(b).toString("base64"); this.onloadend?.() }) }
}

const dir = process.argv[2]
const std = (name, color, o = {}) => new THREE.MeshStandardMaterial({ name, color, roughness: 0.6, ...o })
const glow = (name, color, k) => std(name, color, { emissive: color, emissiveIntensity: k, roughness: 0.4 })
const PARTS = {
    base: std("Base", "#2a2d33", { metalness: 0.6, roughness: 0.45 }),
    base_pad: std("Padding", "#0f5a3a", { roughness: 0.8 }),
    pad_logo: std("PadLogo", "#f4f2ec"),
    upright: std("Upright", "#15171a", { metalness: 0.6, roughness: 0.4 }),
    boom: std("Boom", "#ff5a1f", { roughness: 0.75 }),
    boom_logo: std("BoomLogo", "#f4f2ec"),
    board_frame: std("BoardFrame", "#1d2024", { metalness: 0.6, roughness: 0.4 }),
    glass: new THREE.MeshPhysicalMaterial({ name: "Glass", color: "#7fb8e6", roughness: 0.05, transparent: true, opacity: 0.35 }),
    board_edge: std("BoardEdge", "#b9bec4", { metalness: 0.9, roughness: 0.25 }),
    board_lines: std("BoardLines", "#ffffff", { roughness: 0.5 }),
    board_pad: std("BoardPad", "#15171a", { roughness: 0.8 }),
    light_red: glow("LightRed", "#e0261b", 0.6),
    light_yellow: glow("LightYellow", "#f2b705", 0.6),
    ring: std("Ring", "#ff5a12", { metalness: 0.4, roughness: 0.35 }),
    net: std("Net", "#f4f4f2", { roughness: 0.9 }),
    shot_clock: std("ShotClock", "#2a2c30", { metalness: 0.5, roughness: 0.45 }),
    shot_clock_digits: glow("ShotClockDigits", "#ff3b1f", 1.4),
    game_clock_digits: glow("GameClockDigits", "#ffc21a", 1.4),
}
// share of the vertices kept on the finely meshed round parts, so the file stays light
const KEEP = { ring: 0.15, net: 0.4 }
// (x, y, z) in mm, z up, court toward -y  ->  (-y, z, -x) in m
const m = new THREE.Matrix4().set(0, -1, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, 0, 0, 1).multiply(new THREE.Matrix4().makeScale(0.001, 0.001, 0.001))
const root = new THREE.Group()
root.name = "ArenaHoop"
const loader = new STLLoader()
let tris = 0
for (const [part, mat] of Object.entries(PARTS)) {
    const buf = readFileSync(`${dir}/${part}.stl`)
    let g = loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
    g.applyMatrix4(m)
    g.deleteAttribute("normal")
    g = mergeVertices(g, 1e-5)
    if (KEEP[part]) g = new SimplifyModifier().modify(g, Math.floor(g.attributes.position.count * (1 - KEEP[part])))
    g.computeVertexNormals()
    tris += g.index.count / 3
    const mesh = new THREE.Mesh(g, mat)
    mesh.name = part
    root.add(mesh)
}
new GLTFExporter().parse(root, (glb) => {
    const out = new URL("../public/design/models/arena-hoop.glb", import.meta.url)
    writeFileSync(out, Buffer.from(glb))
    console.log("wrote", out.pathname, Buffer.from(glb).length, "bytes,", tris, "triangles")
}, (e) => { console.error(e); process.exit(1) }, { binary: true })
