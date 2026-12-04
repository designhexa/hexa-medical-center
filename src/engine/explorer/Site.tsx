import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { LaidOutModel } from './types'

type V3 = [number, number, number]
const box = new THREE.BoxGeometry(1, 1, 1)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16)
const mat = (color: string, o: { rough?: number; metal?: number; emissive?: string; ei?: number; opacity?: number } = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.8, metalness: o.metal ?? 0.02, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1 })
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1 }
  return m
}
const Bx = ({ p, s, m, r }: { p: V3; s: V3; m: THREE.Material; r?: V3 }) => <mesh geometry={box} material={m} position={p} scale={s} rotation={r} />

/** Ukuran jalan lingkar (garis tengah) yang dipakai bersama oleh jalan, drop zone & penempatan pohon. */
export function ringRoad(model: LaidOutModel) {
  const { w, d } = model.spec.footprint
  const width = 4.5
  // spurW: lebar jalur masuk/keluar; spurFillet: jari-jari lengkung pelebaran di pertemuan dengan jalan lingkar
  return { width, x: w / 2 + 5, zBack: -(d / 2 + 9), zFront: d / 2 + 9.5, radius: 4, spurX: w / 2 - 4, spurW: 4, spurFillet: 2.5, spurLen: 14, y: -0.31 }
}
type Ring = ReturnType<typeof ringRoad>
type P2 = [number, number]

/** Area drop zone IGD (koordinat dunia): teluk aspal di sisi dalam jalan lingkar belakang. */
export function dropZone(model: LaidOutModel, x: number) {
  const R = ringRoad(model)
  const zf = -model.spec.footprint.d / 2
  const padD = 2.2
  return {
    x, padD, zf,
    zTop: zf - padD, // tepi pelataran pintu IGD
    zRing: R.zBack + R.width / 2, // tepi dalam jalan lingkar belakang
    a: x - 3.3, b: x + 9.2, // rentang x: marka di depan kanopi (barat), ambulans (timur)
    fillet: 1.8, corner: 1.1,
  }
}

/** Garis tengah jalan lingkar (persegi panjang membulat, busur lingkaran) sebagai titik-titik berurutan. */
function ringCenterline(R: Ring, breaks: { front: number[]; back: number[] }): P2[] {
  const r = R.radius, X = R.x - r, Zf = R.zFront - r, Zb = R.zBack + r
  const out: P2[] = []
  const line = (a: P2, b: P2, extra: number[], alongX: boolean) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const ts = new Set<number>()
    const n = Math.ceil(len / 0.5)
    for (let i = 0; i < n; i++) ts.add(i / n)
    for (const e of extra) { const t = alongX ? (e - a[0]) / (b[0] - a[0]) : (e - a[1]) / (b[1] - a[1]); if (t > 0 && t < 1) ts.add(t) }
    for (const t of [...ts].sort((m, k) => m - k)) out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
  }
  // busur seperempat lingkaran dari sudut a0 ke a1 (titik akhir milik garis berikutnya)
  const arc = (cx: number, cz: number, a0: number, a1: number) => { for (let i = 0; i < 16; i++) { const a = a0 + (i / 16) * (a1 - a0); out.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]) } }
  // berlawanan jarum jam dilihat dari atas (x kanan, z ke bawah layar = selatan): depan barat→timur, timur selatan→utara, …
  line([-X, R.zFront], [X, R.zFront], breaks.front, true); arc(X, Zf, Math.PI / 2, 0)
  line([R.x, Zf], [R.x, Zb], [], false); arc(X, Zb, 0, -Math.PI / 2)
  line([X, R.zBack], [-X, R.zBack], breaks.back, true); arc(-X, Zb, -Math.PI / 2, -Math.PI)
  line([-R.x, Zb], [-R.x, Zf], [], false); arc(-X, Zf, Math.PI, Math.PI / 2)
  return out
}
/**
 * Pita datar di sepanjang polyline, di antara offset a dan b dari garis (offset + = arah `side`).
 * `skip(x, z)` menghilangkan potongan yang titik tengahnya berada di celah (mis. pertemuan jalan).
 */
function stripGeo(pts: P2[], a: number, b: number, opts: { closed?: boolean; normal: (i: number, t: P2) => P2; skip?: (x: number, z: number) => boolean }) {
  const n = pts.length
  const tan = (i: number): P2 => {
    const p = pts[opts.closed ? (i - 1 + n) % n : Math.max(0, i - 1)], q = pts[opts.closed ? (i + 1) % n : Math.min(n - 1, i + 1)]
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
  }
  const nor = pts.map((_, i) => opts.normal(i, tan(i)))
  const pos: number[] = []
  const m = opts.closed ? n : n - 1
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % n
    const P = pts[i], Q = pts[j]
    if (opts.skip?.((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)) continue
    const A = nor[i], B = nor[j]
    const v = (p: P2, nn: P2, o: number) => [p[0] + nn[0] * o, 0, p[1] + nn[1] * o]
    const p0 = v(P, A, a), p1 = v(P, A, b), q0 = v(Q, B, a), q1 = v(Q, B, b)
    pos.push(...p0, ...q0, ...p1, ...p1, ...q0, ...q1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  // pastikan muka menghadap ke atas
  const arr = g.attributes.position.array as Float32Array
  for (let i = 0; i < arr.length; i += 9) {
    const ux = arr[i + 3] - arr[i], uz = arr[i + 5] - arr[i + 2], vx = arr[i + 6] - arr[i], vz = arr[i + 8] - arr[i + 2]
    if (uz * vx - ux * vz < 0) for (let k = 0; k < 3; k++) { const t = arr[i + 3 + k]; arr[i + 3 + k] = arr[i + 6 + k]; arr[i + 6 + k] = t }
  }
  g.computeVertexNormals()
  return g
}
/** Isi poligon datar (bidang xz) dari titik-titik batas. */
function fillGeo(pts: P2[]) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))
  const g = new THREE.ShapeGeometry(s)
  g.rotateX(-Math.PI / 2)
  return g
}
/** Busur lingkaran dari sudut a0 ke a1 (rad) sebagai titik (x, z). */
function arcPts(cx: number, cz: number, r: number, a0: number, a1: number, n = 14): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)] as P2 })
}
/**
 * Batas kiri & kanan jalur masuk/keluar: dimulai dari tepi luar jalan lingkar dengan lengkung pelebaran,
 * lalu lurus ke selatan. Diurutkan dari jalan lingkar menjauh.
 */
function spurEdges(R: Ring, sx: number): { left: P2[]; right: P2[]; z0: number; z1: number } {
  const z0 = R.zFront + R.width / 2, z1 = z0 + R.spurLen, h = R.spurW / 2, f = R.spurFillet
  const left = [...arcPts(sx - h - f, z0 + f, f, -Math.PI / 2, 0), [sx - h, z1] as P2]
  const right = [...arcPts(sx + h + f, z0 + f, f, -Math.PI / 2, -Math.PI), [sx + h, z1] as P2]
  return { left, right, z0, z1 }
}
/** Batas teluk drop zone (dari tepi jalan lingkar di barat, memutar lewat sisi gedung, kembali ke jalan di timur). */
function dropZoneEdge(Z: ReturnType<typeof dropZone>): P2[] {
  const { a, b, zTop, zRing, fillet: f, corner: c } = Z
  return [
    ...arcPts(a - f, zRing + f, f, -Math.PI / 2, 0),
    ...arcPts(a + c, zTop - c, c, Math.PI, Math.PI / 2, 8),
    ...arcPts(b - c, zTop - c, c, Math.PI / 2, 0, 8),
    ...arcPts(b + f, zRing + f, f, Math.PI, Math.PI * 1.5),
  ]
}

const arrowGeo = (() => {
  const s = new THREE.Shape()
  s.moveTo(-1.1, -0.12); s.lineTo(0.25, -0.12); s.lineTo(0.25, -0.42); s.lineTo(1.1, 0); s.lineTo(0.25, 0.42); s.lineTo(0.25, 0.12); s.lineTo(-1.1, 0.12); s.closePath()
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g
})()

/**
 * Jalan aspal lingkar satu arah berlawanan arah jarum jam (dilihat dari atas):
 * depan → timur, sisi timur → utara, belakang → barat, sisi barat → selatan.
 * Jalur masuk/keluar di depan dan teluk drop zone IGD di belakang tersambung dengan lengkung pelebaran;
 * garis tepi & trotoar jalan lingkar diputus di pertemuan itu sehingga aspal menyatu mulus.
 */
export function RingRoad({ model, erX }: { model: LaidOutModel; erX?: number | null }) {
  const R = ringRoad(model)
  const m = useMemo(() => ({
    asphalt: mat('#4d5357', { rough: 0.95 }), line: mat('#f4f1e6', { rough: 0.6 }), curb: mat('#d9d5cc', { rough: 0.85 }),
  }), [])
  const geos = useMemo(() => {
    const h = R.spurW / 2 + R.spurFillet
    const Z = erX != null ? dropZone(model, erX) : null
    const pts = ringCenterline(R, { front: [-R.spurX - h, -R.spurX + h, R.spurX - h, R.spurX + h], back: Z ? [Z.a - Z.fillet, Z.b + Z.fillet] : [] })
    const cx = 0, cz = (R.zFront + R.zBack) / 2
    // normal ke luar cincin
    const out = (i: number, t: P2): P2 => { const n: P2 = [t[1], -t[0]]; const p = pts[i]; return n[0] * (p[0] - cx) + n[1] * (p[1] - cz) >= 0 ? n : [-n[0], -n[1]] }
    const W = R.width / 2
    const frontGap = (x: number, z: number) => z > 0 && (Math.abs(x + R.spurX) < h || Math.abs(x - R.spurX) < h)
    const backGap = (x: number, z: number) => !!Z && z < 0 && x > Z.a - Z.fillet && x < Z.b + Z.fillet && Math.abs(z - R.zBack) < 0.01
    const ring = (a: number, b: number, skip?: (x: number, z: number) => boolean) => stripGeo(pts, a, b, { closed: true, normal: out, skip })
    const g: THREE.BufferGeometry[] = [], lines: THREE.BufferGeometry[] = [], curbs: THREE.BufferGeometry[] = []
    g.push(ring(-W, W))
    lines.push(ring(W - 0.4, W - 0.25, frontGap), ring(-W + 0.25, -W + 0.4, backGap))
    curbs.push(ring(W, W + 0.35, frontGap), ring(-W - 0.35, -W, backGap))
    // jalur masuk & keluar
    for (const sx of [-R.spurX, R.spurX]) {
      const e = spurEdges(R, sx)
      g.push(fillGeo([[e.left[0][0], e.z0 - 0.6], ...e.left, ...[...e.right].reverse(), [e.right[0][0], e.z0 - 0.6]]))
      // offset ke dalam aspal: kiri → (tz, −tx), kanan → (−tz, tx)
      const inL = (_: number, t: P2): P2 => [t[1], -t[0]], inR = (_: number, t: P2): P2 => [-t[1], t[0]]
      lines.push(stripGeo(e.left, 0.25, 0.4, { normal: inL }), stripGeo(e.right, 0.25, 0.4, { normal: inR }))
      curbs.push(stripGeo(e.left, -0.35, 0, { normal: inL }), stripGeo(e.right, -0.35, 0, { normal: inR }))
    }
    // teluk drop zone IGD
    if (Z) {
      const e = dropZoneEdge(Z)
      g.push(fillGeo([[e[0][0], Z.zRing - 0.6], ...e, [e[e.length - 1][0], Z.zRing - 0.6]]))
      // trotoar di sisi luar teluk (kiri arah tempuh barat → sisi gedung → timur)
      curbs.push(stripGeo(e, 0, 0.35, { normal: (_: number, t: P2): P2 => [-t[1], t[0]] }))
    }
    return { g, lines, curbs }
  }, [model, erX])
  useEffect(() => () => [...geos.g, ...geos.lines, ...geos.curbs].forEach((x) => x.dispose()), [geos])
  // panah arah: [x, z, rotasiY]
  const arrows = useMemo(() => {
    const a: [number, number, number][] = []
    for (const x of [-6, 6]) a.push([x, R.zFront, 0]) // depan: ke timur (+x)
    for (const x of [12, 4, -4, -12]) a.push([x, R.zBack, Math.PI]) // belakang: ke barat (−x)
    const zs = [R.zBack + 6, (R.zBack + R.zFront) / 2, R.zFront - 6]
    for (const z of zs) { a.push([R.x, z, Math.PI / 2]); a.push([-R.x, z, -Math.PI / 2]) } // timur: ke utara (−z); barat: ke selatan (+z)
    a.push([-R.spurX, R.zFront + 8, Math.PI / 2]) // jalur masuk: menuju lingkar
    a.push([R.spurX, R.zFront + 8, -Math.PI / 2]) // jalur keluar: menjauhi lingkar
    return a
  }, [R.x, R.zBack, R.zFront, R.spurX])
  return (
    <group position={[0, R.y, 0]}>
      {geos.g.map((g, i) => <mesh key={`a${i}`} geometry={g} material={m.asphalt} position={[0, i ? -0.001 : 0, 0]} />)}
      {geos.lines.map((g, i) => <mesh key={`l${i}`} geometry={g} material={m.line} position={[0, 0.006, 0]} />)}
      {geos.curbs.map((g, i) => <mesh key={`c${i}`} geometry={g} material={m.curb} position={[0, 0.03, 0]} />)}
      {arrows.map(([x, z, r], i) => <mesh key={i} geometry={arrowGeo} material={m.line} position={[x, 0.008, z]} rotation={[0, r, 0]} />)}
    </group>
  )
}

const drawErSign = (c: HTMLCanvasElement) => {
  const g = c.getContext('2d')!; const w = c.width, h = c.height
  g.fillStyle = '#c8333a'; g.fillRect(0, 0, w, h)
  const f = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'system-ui, sans-serif'
  // palang putih
  const s = h * 0.56, a = s * 0.34, x = h * 0.55, y = h / 2
  g.fillStyle = '#ffffff'; g.fillRect(x - a / 2, y - s / 2, a, s); g.fillRect(x - s / 2, y - a / 2, s, a)
  g.font = `800 ${h * 0.5}px ${f}`; g.textBaseline = 'middle'
  g.fillText('IGD 24 JAM', h * 1.05, y + h * 0.03)
}
const drawDropZone = (c: HTMLCanvasElement) => {
  const g = c.getContext('2d')!; const w = c.width, h = c.height
  g.clearRect(0, 0, w, h)
  g.strokeStyle = '#e2b93b'; g.lineWidth = h * 0.05
  g.strokeRect(g.lineWidth, g.lineWidth, w - g.lineWidth * 2, h - g.lineWidth * 2)
  g.save(); g.beginPath(); g.rect(0, 0, w * 0.2, h); g.rect(w * 0.8, 0, w * 0.2, h); g.clip()
  for (let x = -h; x < w; x += h * 0.22) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke() }
  g.restore()
  const f = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'system-ui, sans-serif'
  g.fillStyle = '#f4f1e6'; g.font = `800 ${h * 0.26}px ${f}`; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('DROP ZONE', w / 2, h * 0.38); g.font = `700 ${h * 0.16}px ${f}`; g.fillText('AMBULANS & IGD', w / 2, h * 0.66)
}
function useTex(w: number, h: number, draw: (c: HTMLCanvasElement) => void) {
  const t = useMemo(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x }, [w, h])
  useEffect(() => {
    const paint = () => { draw(t.image as HTMLCanvasElement); t.needsUpdate = true }
    paint(); let alive = true; document.fonts?.ready.then(() => { if (alive) paint() })
    return () => { alive = false; t.dispose() }
  }, [t, draw])
  return t
}

/**
 * Pintu IGD di sisi belakang gedung: kanopi merah-putih bertuliskan IGD 24 JAM, pintu kaca geser,
 * jalur landai, dan area drop zone beraspal yang tersambung ke jalan lingkar. Koordinat: x pusat pintu,
 * z = muka fasad belakang; kanopi menjorok ke arah −z.
 */
export function ErEntrance({ model, x }: { model: LaidOutModel; x: number }) {
  const R = ringRoad(model)
  const m = useMemo(() => ({
    white: mat('#f4f4f0', { rough: 0.55 }), red: mat('#c8333a', { rough: 0.6 }), steel: mat('#9aa3a3', { rough: 0.35, metal: 0.6 }),
    glass: mat('#cfe8e6', { rough: 0.08, metal: 0.1, opacity: 0.4 }), light: mat('#fff4dc', { emissive: '#ffe1a6', ei: 1.4 }),
    asphalt: mat('#4d5357', { rough: 0.95 }), paving: mat('#e4e1da', { rough: 0.5 }), dark: mat('#33393a', { rough: 0.5, metal: 0.3 }),
    amb: mat('#f7f7f4', { rough: 0.4 }), ambGlass: mat('#2d3c44', { rough: 0.2, metal: 0.2 }), blue: mat('#2f6fd6', { emissive: '#2f6fd6', ei: 0.6 }),
  }), [])
  const sign = useTex(1024, 160, drawErSign)
  const dz = useTex(1024, 512, drawDropZone)
  const signMat = useMemo(() => new THREE.MeshStandardMaterial({ map: sign, roughness: 0.5 }), [sign])
  const dzMat = useMemo(() => new THREE.MeshBasicMaterial({ map: dz, transparent: true, depthWrite: false }), [dz])
  // teluk aspal drop zone digambar oleh RingRoad (menyatu dengan jalan lingkar); di sini marka, pelataran & kanopi
  const Z = dropZone(model, x)
  const { padD, zf } = Z
  const D = 3.6, top = 3.35
  // marka DROP ZONE tepat di depan kanopi (pusat x pintu), ambulans parkir di sisi timur marka
  const txW = 6.2, txD = 3.1, txZ = zf - D - txD / 2 + 0.15
  const ambX = x + 6.4
  return (
    <group>
      {/* pelataran pintu IGD (sejajar lantai gedung) */}
      <Bx p={[x, 0.03, zf - padD / 2]} s={[9, 0.06, padD]} m={m.paving} />
      <mesh position={[x, R.y + 0.012, txZ]} rotation={[-Math.PI / 2, 0, Math.PI]} scale={[txW, txD, 1]} renderOrder={2}><planeGeometry /><primitive object={dzMat} attach="material" /></mesh>
      {/* jalur landai dari drop zone ke pelataran */}
      <Bx p={[x, (R.y + 0.06) / 2, Z.zTop + 0.0]} s={[3.2, 0.06, 1.2]} m={m.paving} r={[-0.28, 0, 0]} />

      {/* kanopi IGD */}
      <group position={[x, 0, zf]}>
        <Bx p={[0, top - 0.3, -D / 2]} s={[6.4, 0.6, D]} m={m.white} />
        <Bx p={[0, top - 0.62, -D / 2]} s={[6.2, 0.04, D - 0.2]} m={m.red} />
        {[-1.6, 0, 1.6].map((lx) => <Bx key={lx} p={[lx, top - 0.65, -D / 2]} s={[0.06, 0.02, D - 0.6]} m={m.light} />)}
        <mesh position={[0, top - 0.3, -D - 0.002]} rotation={[0, Math.PI, 0]} scale={[5.6, 0.5, 1]}><planeGeometry /><primitive object={signMat} attach="material" /></mesh>
        {[-2.9, 2.9].map((cx) => <Bx key={cx} p={[cx, (top - 0.6) / 2, -D + 0.3]} s={[0.22, top - 0.6, 0.22]} m={m.steel} />)}
        {/* pintu kaca geser */}
        <Bx p={[0, 1.15, -0.1]} s={[3.2, 2.3, 0.04]} m={m.glass} />
        <Bx p={[0, 2.35, -0.1]} s={[3.3, 0.12, 0.14]} m={m.steel} />
        {[-1.6, 0, 1.6].map((lx) => <Bx key={`m${lx}`} p={[lx, 1.15, -0.1]} s={[0.06, 2.3, 0.1]} m={m.steel} />)}
      </group>

      {/* ambulans di drop zone */}
      <group position={[ambX, R.y + 0.01, txZ]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx p={[0, 0.95, 0]} s={[1.9, 1.5, 4.4]} m={m.amb} />
        <Bx p={[0, 0.75, 2.35]} s={[1.85, 1.0, 0.5]} m={m.amb} />
        <Bx p={[0, 1.05, 2.25]} s={[1.7, 0.45, 0.32]} m={m.ambGlass} />
        <Bx p={[0, 0.95, 0]} s={[1.92, 0.16, 4.42]} m={m.red} />
        <Bx p={[0, 1.74, 1.4]} s={[1.0, 0.1, 0.25]} m={m.blue} />
        {[-1.4, 1.5].map((z) => [-0.85, 0.85].map((sx) => <mesh key={`${z}${sx}`} geometry={cyl} material={m.dark} position={[sx, 0.32, z]} rotation={[0, 0, Math.PI / 2]} scale={[0.32, 0.22, 0.32]} />))}
      </group>
    </group>
  )
}
