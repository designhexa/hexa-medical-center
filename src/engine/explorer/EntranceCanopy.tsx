import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Shrub, Tree } from './Furniture'

type V3 = [number, number, number]
const box = new THREE.BoxGeometry(1, 1, 1)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18)
const mat = (color: string, o: { rough?: number; metal?: number; emissive?: string; ei?: number; opacity?: number } = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.7, metalness: o.metal ?? 0.02, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1 })
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1 }
  return m
}
const Bx = ({ p, s, m }: { p: V3; s: V3; m: THREE.Material }) => <mesh geometry={box} material={m} position={p} scale={s} />
const Cy = ({ p, s, m }: { p: V3; s: V3; m: THREE.Material }) => <mesh geometry={cyl} material={m} position={p} scale={s} />

const TEAL = '#4f9a92', DEEP = '#0f6e6a', RED = '#c8333a', LEAF = '#7cb342'
const fontFamily = () => getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'system-ui, sans-serif'

/** Logo palang hijau-teal dengan daun, digambar di kanvas 2D. */
function drawLogo(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const a = s * 0.34
  g.fillStyle = TEAL
  const r = s * 0.08
  const rr = (rx: number, ry: number, w: number, h: number) => { g.beginPath(); g.roundRect(rx, ry, w, h, r); g.fill() }
  rr(x - a / 2, y - s / 2, a, s)
  rr(x - s / 2, y - a / 2, s, a)
  g.fillStyle = LEAF
  g.beginPath()
  g.moveTo(x - s * 0.16, y + s * 0.16)
  g.quadraticCurveTo(x - s * 0.18, y - s * 0.2, x + s * 0.2, y - s * 0.2)
  g.quadraticCurveTo(x + s * 0.2, y + s * 0.16, x - s * 0.16, y + s * 0.16)
  g.fill()
  g.strokeStyle = '#ffffff'; g.lineWidth = s * 0.025
  g.beginPath(); g.moveTo(x - s * 0.12, y + s * 0.12); g.lineTo(x + s * 0.14, y - s * 0.14); g.stroke()
}

/** Tekstur kanvas yang digambar ulang setelah font situs siap. */
function useCanvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    return t
  }, [w, h])
  useEffect(() => {
    const paint = () => { const g = (tex.image as HTMLCanvasElement).getContext('2d')!; g.clearRect(0, 0, w, h); draw(g, w, h); tex.needsUpdate = true }
    paint()
    let alive = true
    document.fonts?.ready.then(() => { if (alive) paint() })
    return () => { alive = false }
  }, [tex, w, h, draw])
  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

const drawFascia = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#f7f7f3'; g.fillRect(0, 0, w, h)
  const f = fontFamily()
  g.font = `800 ${h * 0.5}px ${f}`
  const text = 'HEXA MEDICAL CENTER'
  const tw = g.measureText(text).width
  const logo = h * 0.62, gap = h * 0.22
  const x0 = (w - (logo + gap + tw)) / 2
  drawLogo(g, x0 + logo / 2, h / 2, logo)
  g.fillStyle = TEAL; g.textBaseline = 'middle'
  g.fillText(text, x0 + logo + gap, h / 2 + h * 0.03)
}

const SIGNS: [string, string][] = [['IGD 24 Jam', RED], ['Pendaftaran', DEEP], ['Poliklinik', DEEP], ['Radiologi', DEEP], ['Laboratorium', DEEP], ['Farmasi', DEEP], ['Rawat Inap', DEEP]]
const drawTotem = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h)
  const f = fontFamily()
  drawLogo(g, w * 0.2, h * 0.09, w * 0.16)
  g.fillStyle = DEEP; g.textBaseline = 'middle'
  g.font = `800 ${w * 0.12}px ${f}`; g.fillText('HEXA', w * 0.32, h * 0.075)
  g.font = `700 ${w * 0.045}px ${f}`; g.fillText('MEDICAL CENTER', w * 0.33, h * 0.12)
  const top = h * 0.19, rowH = h * 0.1, pad = w * 0.06
  SIGNS.forEach(([label, color], i) => {
    const y = top + i * (rowH + h * 0.012)
    g.fillStyle = color; g.fillRect(pad, y, w - pad * 2, rowH)
    g.fillStyle = '#ffffff'
    g.font = `700 ${rowH * 0.42}px ${f}`; g.fillText(label, pad + w * 0.16, y + rowH / 2)
    // ikon kotak & panah
    g.strokeStyle = '#ffffff'; g.lineWidth = rowH * 0.07
    g.strokeRect(pad + w * 0.04, y + rowH * 0.25, rowH * 0.5, rowH * 0.5)
    const ax = w - pad - w * 0.1, ay = y + rowH / 2
    g.beginPath(); g.moveTo(ax - rowH * 0.3, ay); g.lineTo(ax + rowH * 0.2, ay); g.moveTo(ax, ay - rowH * 0.2); g.lineTo(ax + rowH * 0.2, ay); g.lineTo(ax, ay + rowH * 0.2); g.stroke()
  })
}

/**
 * Kanopi pintu utama: fasia putih bertuliskan HEXA MEDICAL CENTER, plafon kayu dengan lampu garis,
 * dua kolom kayu, pintu kaca geser di antara pilar batu, pot tanaman, totem penunjuk arah,
 * bedeng bunga, lampu taman, dan jalur pemandu (guiding block).
 * Koordinat lokal: x sejajar fasad, z keluar dari fasad (0 = muka gedung), y = permukaan tanah.
 */
export function EntranceCanopy({ position }: { position: V3 }) {
  const m = useMemo(() => ({
    white: mat('#f4f4f0', { rough: 0.55 }), wood: mat('#c9945c', { rough: 0.6 }), woodDark: mat('#a8743f', { rough: 0.6 }),
    stone: mat('#b9b4ab', { rough: 0.9 }), paving: mat('#e4e1da', { rough: 0.5 }), tactile: mat('#e0b84a', { rough: 0.7 }),
    steel: mat('#9aa3a3', { rough: 0.35, metal: 0.6 }), glass: mat('#cfe8e6', { rough: 0.08, metal: 0.1, opacity: 0.38 }),
    light: mat('#fff4dc', { emissive: '#ffe1a6', ei: 1.4 }), pot: mat('#f2f1ec', { rough: 0.4 }), dark: mat('#33393a', { rough: 0.5, metal: 0.3 }),
    soil: mat('#6b5340', { rough: 1 }), curb: mat('#d8d4cb', { rough: 0.8 }),
    leaf: mat('#3f7a5e', { rough: 0.9 }), green: mat('#6fa57a', { rough: 0.9 }), red: mat('#c4475a', { rough: 0.8 }), pink: mat('#e27a8a', { rough: 0.8 }),
  }), [])
  const fascia = useCanvasTexture(2048, 200, drawFascia)
  const totem = useCanvasTexture(512, 1024, drawTotem)
  const faciaMat = useMemo(() => new THREE.MeshStandardMaterial({ map: fascia, roughness: 0.55 }), [fascia])
  const totemMat = useMemo(() => new THREE.MeshStandardMaterial({ map: totem, roughness: 0.5 }), [totem])

  const W = 8.2, D = 4.4, top = 3.75, fh = 0.78 // lebar, kedalaman, tinggi puncak & tebal fasia kanopi
  const soffitY = top - fh
  const colX = 3.55, colZ = D - 0.55
  return (
    <group position={position}>
      {/* pelataran batu + guiding block */}
      <Bx p={[0, 0.03, 3.4]} s={[10, 0.06, 6.8]} m={m.paving} />
      <Bx p={[0, 0.065, 3.4]} s={[0.32, 0.02, 6.8]} m={m.tactile} />

      {/* kanopi: fasia putih, plafon kayu, lampu garis & downlight */}
      <Bx p={[0, top - fh / 2, D / 2]} s={[W, fh, D]} m={m.white} />
      <mesh position={[0, top - fh / 2, D + 0.002]} scale={[W, fh, 1]}><planeGeometry /><primitive object={faciaMat} attach="material" /></mesh>
      <Bx p={[0, soffitY - 0.02, D / 2 - 0.05]} s={[W - 0.3, 0.04, D - 0.25]} m={m.wood} />
      {Array.from({ length: 13 }).map((_, i) => <Bx key={`sl${i}`} p={[-W / 2 + 0.45 + i * ((W - 0.9) / 12), soffitY - 0.05, D / 2 - 0.05]} s={[0.05, 0.03, D - 0.3]} m={m.woodDark} />)}
      {[-2.3, -0.9, 0.9, 2.3].map((x, i) => <Bx key={`ls${i}`} p={[x, soffitY - 0.075, D / 2 + 0.1]} s={[0.05, 0.02, 1.9]} m={m.light} />)}
      {[0.9, 2.0, 3.1].map((z) => <Cy key={`dl${z}`} p={[0, soffitY - 0.07, z]} s={[0.08, 0.02, 0.08]} m={m.light} />)}

      {/* kolom kayu */}
      {[-colX, colX].map((x) => (
        <group key={`c${x}`}>
          <Bx p={[x, soffitY / 2, colZ]} s={[0.36, soffitY, 0.36]} m={m.wood} />
          <Bx p={[x, 0.08, colZ]} s={[0.46, 0.1, 0.46]} m={m.stone} />
        </group>
      ))}

      {/* muka pintu: pilar batu, rangka baja, kaca & pintu geser */}
      {[-2.05, 2.05].map((x) => <Bx key={`ps${x}`} p={[x, soffitY / 2, 0.14]} s={[0.4, soffitY, 0.28]} m={m.stone} />)}
      <Bx p={[0, soffitY - 0.2, 0.14]} s={[3.7, 0.4, 0.2]} m={m.steel} />
      <Bx p={[0, 2.38, 0.14]} s={[3.7, 0.08, 0.12]} m={m.steel} />
      {[-1.85, -0.92, 0, 0.92, 1.85].map((x) => <Bx key={`mu${x}`} p={[x, 1.2, 0.14]} s={[0.05, 2.4, 0.1]} m={m.steel} />)}
      <Bx p={[0, 1.2, 0.12]} s={[3.7, 2.4, 0.03]} m={m.glass} />
      <Bx p={[0, 0.07, 0.14]} s={[3.7, 0.04, 0.16]} m={m.steel} />
      <Bx p={[0, 2.5, 0.25]} s={[0.4, 0.08, 0.06]} m={m.dark} />

      {/* pot tanaman di kiri-kanan pintu */}
      {[-1.55, 1.55].map((x) => (
        <group key={`pot${x}`} position={[x, 0, 0.7]}>
          <Cy p={[0, 0.32, 0]} s={[0.24, 0.64, 0.24]} m={m.pot} />
          <Tree p={[0, 0.3, 0]} s={0.55} m={{ wood: m.woodDark, leaf: m.leaf, green: m.green }} />
        </group>
      ))}

      {/* bedeng bunga di kaki kolom */}
      {[-1, 1].map((sd) => (
        <group key={`bed${sd}`} position={[sd * (colX + 1.0), 0, colZ + 0.6]}>
          <Bx p={[0, 0.12, 0]} s={[1.8, 0.24, 1.4]} m={m.curb} />
          <Bx p={[0, 0.245, 0]} s={[1.65, 0.02, 1.25]} m={m.soil} />
          <Shrub p={[-0.35, 0.24, -0.2]} s={1} m={{ wood: m.wood, leaf: m.leaf, green: m.green }} />
          <Shrub p={[0.35, 0.24, 0.25]} s={0.85} m={{ wood: m.wood, leaf: m.red, green: m.pink }} />
        </group>
      ))}

      {/* totem penunjuk arah */}
      <group position={[colX + 1.35, 0, D + 0.9]} rotation={[0, -0.25, 0]}>
        <Bx p={[0, 1.2, 0]} s={[1.0, 2.4, 0.26]} m={m.white} />
        <mesh position={[0, 1.24, 0.131]} scale={[0.92, 1.84, 1]}><planeGeometry /><primitive object={totemMat} attach="material" /></mesh>
        <Bx p={[0, 0.05, 0]} s={[1.1, 0.1, 0.36]} m={m.stone} />
      </group>

      {/* lampu taman (bollard) */}
      {[[-4.6, 5.6], [4.6, 6.4], [-1.6, 6.6], [1.6, 6.6]].map(([x, z]) => (
        <group key={`bo${x}${z}`} position={[x, 0, z]}>
          <Cy p={[0, 0.38, 0]} s={[0.07, 0.76, 0.07]} m={m.dark} />
          <Cy p={[0, 0.7, 0]} s={[0.075, 0.12, 0.075]} m={m.light} />
        </group>
      ))}
    </group>
  )
}
