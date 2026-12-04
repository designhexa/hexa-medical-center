import { useMemo } from 'react'
import * as THREE from 'three'
import type { LaidOutRoom } from './types'

export interface Mats { white: THREE.Material; wood: THREE.Material; teal: THREE.Material; dark: THREE.Material; sage: THREE.Material; green: THREE.Material; leaf: THREE.Material; steel: THREE.Material; water: THREE.Material; warm: THREE.Material; alert: THREE.Material }
const box = new THREE.BoxGeometry(1, 1, 1)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 20)
const tor = new THREE.TorusGeometry(1, 0.28, 16, 36)

type V3 = [number, number, number]
export const B = ({ p, s, m, r }: { p: V3; s: V3; m: THREE.Material; r?: V3 }) => <mesh geometry={box} material={m} position={p} scale={s} rotation={r} />
const C = ({ p, s, m }: { p: V3; s: V3; m: THREE.Material }) => <mesh geometry={cyl} material={m} position={p} scale={s} />

const ico = new THREE.IcosahedronGeometry(1, 1)
const trunkGeo = new THREE.CylinderGeometry(0.55, 1, 1, 7)
const cone9 = new THREE.ConeGeometry(1, 1, 9)
const disc = new THREE.CircleGeometry(1, 24)
const shadowMat = new THREE.MeshBasicMaterial({ color: '#1d3b33', transparent: true, opacity: 0.09, depthWrite: false })

/** Bilangan acak deterministik dari posisi, agar tiap pohon unik tetapi stabil antar render. */
function rng(p: V3) {
  let a = (Math.floor(p[0] * 73.13) * 374761 + Math.floor(p[2] * 51.71) * 668265) | 0
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
type TreeMats = Pick<Mats, 'wood' | 'leaf' | 'green'> & { light?: THREE.Material }
const Shadow = ({ r }: { r: number }) => <mesh geometry={disc} material={shadowMat} rotation={[-Math.PI / 2, 0, 0]} position={[0.15, 0.02, 0.1]} scale={r} renderOrder={1} />

/** Pohon berdaun lebar: batang meruncing dengan dua cabang dan tajuk dari gumpalan daun berlapis. */
export function Tree({ p, s = 1, m, shadow }: { p: V3; s?: number; m: TreeMats; shadow?: boolean }) {
  const parts = useMemo(() => {
    const r = rng(p)
    const rot = r() * Math.PI * 2
    const lean: V3 = [(r() - 0.5) * 0.12, rot, (r() - 0.5) * 0.12]
    const puffs: { p: V3; s: number; k: 0 | 1 | 2 }[] = []
    const n = 6 + Math.floor(r() * 3)
    puffs.push({ p: [0, 1.55, 0], s: 0.62 + r() * 0.1, k: 0 })
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.6
      const rad = 0.38 + r() * 0.2
      const y = 1.3 + r() * 0.55
      puffs.push({ p: [Math.cos(a) * rad, y, Math.sin(a) * rad], s: 0.34 + r() * 0.2, k: y > 1.6 ? 2 : r() > 0.5 ? 1 : 0 })
    }
    puffs.push({ p: [(r() - 0.5) * 0.2, 1.98 + r() * 0.12, (r() - 0.5) * 0.2], s: 0.36 + r() * 0.08, k: 2 })
    return { lean, puffs }
  }, [p])
  const mat = (k: 0 | 1 | 2) => (k === 0 ? m.leaf : k === 1 ? m.green : m.light ?? m.green)
  return (
    <group position={p} scale={s}>
      {shadow && <Shadow r={0.95} />}
      <group rotation={parts.lean}>
        <mesh geometry={trunkGeo} material={m.wood} position={[0, 0.6, 0]} scale={[0.085, 1.2, 0.085]} />
        <mesh geometry={trunkGeo} material={m.wood} position={[0.16, 1.08, 0]} rotation={[0, 0, -0.75]} scale={[0.04, 0.5, 0.04]} />
        <mesh geometry={trunkGeo} material={m.wood} position={[-0.13, 1.14, 0.05]} rotation={[0.2, 0, 0.7]} scale={[0.035, 0.42, 0.035]} />
        {parts.puffs.map((q, i) => <mesh key={i} geometry={ico} material={mat(q.k)} position={q.p} scale={[q.s, q.s * 0.86, q.s]} />)}
      </group>
    </group>
  )
}

/** Cemara bertingkat: tiga kerucut daun bergantian warna di atas batang pendek. */
export function Pine({ p, s = 1, m, shadow }: { p: V3; s?: number; m: THREE.Material | TreeMats; shadow?: boolean }) {
  const mm: TreeMats = m instanceof THREE.Material ? { wood: m, leaf: m, green: m } : m
  const tiers: [number, number, number][] = [[0.95, 0.62, 1.0], [1.5, 0.48, 0.85], [1.98, 0.32, 0.7]]
  return (
    <group position={p} scale={s}>
      {shadow && <Shadow r={0.75} />}
      <mesh geometry={trunkGeo} material={mm.wood} position={[0, 0.3, 0]} scale={[0.08, 0.6, 0.08]} />
      {tiers.map(([y, r, h], i) => <mesh key={i} geometry={cone9} material={i === 1 ? mm.green : mm.leaf} position={[0, y, 0]} scale={[r, h, r]} />)}
    </group>
  )
}

/** Palem tropis: batang melengkung bersegmen dengan pelepah yang menjuntai. */
export function Palm({ p, s = 1, m, shadow }: { p: V3; s?: number; m: TreeMats & { bark?: THREE.Material }; shadow?: boolean }) {
  const parts = useMemo(() => {
    const r = rng(p)
    const bend = 0.12 + r() * 0.1
    const dir = r() * Math.PI * 2
    const segs: { p: V3; rz: number }[] = []
    let x = 0, y = 0
    for (let i = 0; i < 7; i++) { const a = bend * (i / 6); x += Math.sin(a) * 0.36; y += Math.cos(a) * 0.36; segs.push({ p: [x, y - 0.18, 0], rz: -a }) }
    const top: V3 = [x, y, 0]
    const fronds = Array.from({ length: 8 }, (_, i) => ({ a: (i / 8) * Math.PI * 2 + r() * 0.3, droop: 0.35 + r() * 0.35, len: 0.85 + r() * 0.25 }))
    return { dir, segs, top, fronds }
  }, [p])
  return (
    <group position={p} scale={s}>
      {shadow && <Shadow r={1.05} />}
      <group rotation={[0, parts.dir, 0]}>
        {parts.segs.map((q, i) => <mesh key={i} geometry={trunkGeo} material={m.bark ?? m.wood} position={q.p} rotation={[0, 0, q.rz]} scale={[0.075 - i * 0.003, 0.37, 0.075 - i * 0.003]} />)}
        <group position={parts.top}>
          {parts.fronds.map((f, i) => (
            <group key={i} rotation={[0, f.a, 0]}>
              <group rotation={[0, 0, -f.droop]}>
                <mesh geometry={ico} material={i % 2 ? m.green : m.leaf} position={[f.len * 0.55, 0, 0]} scale={[f.len * 0.6, 0.025, 0.17]} />
              </group>
            </group>
          ))}
          <mesh geometry={ico} material={m.wood} position={[0, -0.05, 0]} scale={0.11} />
        </group>
      </group>
    </group>
  )
}

/** Semak rendah: beberapa gumpalan daun. */
export function Shrub({ p, s = 1, m }: { p: V3; s?: number; m: TreeMats }) {
  const puffs = useMemo(() => {
    const r = rng(p)
    return Array.from({ length: 3 }, (_, i) => ({ p: [(i - 1) * 0.32 + (r() - 0.5) * 0.1, 0.22 + r() * 0.05, (r() - 0.5) * 0.18] as V3, s: 0.26 + r() * 0.1, k: i % 2 }))
  }, [p])
  return <group position={p} scale={s}>{puffs.map((q, i) => <mesh key={i} geometry={ico} material={q.k ? m.green : m.leaf} position={q.p} scale={[q.s, q.s * 0.8, q.s]} />)}</group>
}

const Bed = ({ p, m, r = 0 }: { p: V3; m: Mats; r?: number }) => (
  <group position={p} rotation={[0, r, 0]}>
    <B p={[0, 0.32, 0]} s={[0.9, 0.12, 2]} m={m.steel} />
    <B p={[0, 0.46, 0.05]} s={[0.84, 0.18, 1.85]} m={m.white} />
    <B p={[0, 0.6, -0.72]} s={[0.5, 0.1, 0.3]} m={m.sage} />
    <B p={[0, 0.7, 0.55]} s={[0.84, 0.04, 0.8]} m={m.teal} />
    <B p={[0, 0.55, 1.02]} s={[0.9, 0.7, 0.06]} m={m.wood} />
  </group>
)

/** Furnitur sederhana yang tetap memberi karakter pada tiap ruangan. Koordinat lokal; `back` = arah dinding belakang (±1). */
export function Furniture({ room, m }: { room: LaidOutRoom; m: Mats }) {
  const { w, d } = room
  const back = room.side === 'N' ? -1 : 1
  const bz = back * (d / 2 - 0.5)
  const items: React.ReactNode[] = []
  switch (room.furniture) {
    case 'seats': {
      const n = Math.max(2, Math.floor((w - 1) / 1.7))
      for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) {
        const x = -w / 2 + 0.9 + (i * (w - 1.8)) / Math.max(1, n - 1)
        const z = back * (0.2 + r * 1.3) * -1 + back * 0.4
        items.push(<group key={`${r}-${i}`} position={[x, 0, z]}><B p={[0, 0.28, 0]} s={[1.2, 0.18, 0.5]} m={r ? m.teal : m.sage} /><B p={[0, 0.55, back * 0.2]} s={[1.2, 0.4, 0.1]} m={r ? m.teal : m.sage} /></group>)
      }
      if (room.id === 'lobby') {
        items.push(<C key="info" p={[0, 0.5, bz]} s={[1.0, 1.0, 1.0]} m={m.white} />, <C key="info2" p={[0, 1.02, bz]} s={[1.06, 0.06, 1.06]} m={m.teal} />)
        items.push(<Tree key="t1" p={[-w / 2 + 0.7, 0, bz]} s={1.2} m={m} />, <Tree key="t2" p={[w / 2 - 0.7, 0, bz]} s={1.2} m={m} />)
      }
      break
    }
    case 'counter':
      items.push(<B key="c" p={[0, 0.55, 0]} s={[w * 0.6, 1.1, 0.7]} m={m.white} />, <B key="t" p={[0, 1.12, 0]} s={[w * 0.62, 0.06, 0.78]} m={m.wood} />, <B key="s" p={[0, 1.5, bz]} s={[w * 0.4, 0.5, 0.06]} m={m.dark} />)
      break
    case 'bed':
      for (let i = 0; i < 3; i++) items.push(<Bed key={i} p={[-w / 2 + 1.2 + i * ((w - 2.4) / 2), 0, back * 0.2]} m={m} r={back > 0 ? Math.PI : 0} />)
      items.push(<B key="cr" p={[0, 0.35, -back * 1.2]} s={[1.4, 0.7, 0.6]} m={m.alert} />)
      break
    case 'ward':
      for (let i = 0; i < 2; i++) items.push(<Bed key={i} p={[-w / 4 + i * (w / 2), 0, back * 0.1]} m={m} r={back > 0 ? Math.PI : 0} />, <B key={`n${i}`} p={[-w / 4 + i * (w / 2) + 0.75, 0.3, bz]} s={[0.4, 0.6, 0.4]} m={m.wood} />)
      items.push(<B key="sofa" p={[w / 2 - 0.9, 0.3, back * -1.0]} s={[1.3, 0.5, 0.6]} m={m.sage} />)
      break
    case 'desk':
      items.push(<B key="d" p={[-w / 4, 0.38, bz]} s={[1.3, 0.76, 0.6]} m={m.wood} />, <C key="ch" p={[-w / 4, 0.3, bz - back * 0.7]} s={[0.22, 0.6, 0.22]} m={m.teal} />, <B key="mon" p={[-w / 4, 0.9, bz]} s={[0.5, 0.3, 0.05]} m={m.dark} />, <B key="ex" p={[w / 4, 0.32, back * 0.3]} s={[0.7, 0.64, 1.7]} m={m.white} />, <B key="cab" p={[w / 2 - 0.35, 0.8, bz]} s={[0.5, 1.6, 0.4]} m={m.sage} />)
      break
    case 'garden':
      items.push(<mesh key="g" geometry={box} material={m.green} position={[0, 0.04, 0]} scale={[w - 0.2, 0.08, d - 0.2]} />, <C key="p" p={[0, 0.1, 0]} s={[1.3, 0.1, 1.3]} m={m.water} />)
      for (let i = 0; i < 6; i++) items.push(<Tree key={i} p={[-w / 2 + 1 + (i * (w - 2)) / 5, 0.05, i % 2 ? d / 2 - 1.2 : -d / 2 + 1.2]} s={0.9 + (i % 3) * 0.3} m={m} />)
      items.push(<B key="b1" p={[-w / 4, 0.3, 0]} s={[1.4, 0.12, 0.45]} m={m.wood} />, <B key="b2" p={[w / 4, 0.3, 0.2]} s={[1.4, 0.12, 0.45]} m={m.wood} />)
      break
    case 'lab':
      for (let i = 0; i < 2; i++) {
        items.push(<B key={`b${i}`} p={[0, 0.45, back * (0.3 + i * 1.2) * -1]} s={[w * 0.8, 0.9, 0.55]} m={m.white} />)
        for (let j = 0; j < 6; j++) items.push(<C key={`t${i}${j}`} p={[-w * 0.32 + j * (w * 0.64) / 5, 1.05, back * (0.3 + i * 1.2) * -1]} s={[0.06, 0.22, 0.06]} m={j % 2 ? m.teal : m.sage} />)
      }
      break
    case 'scanner':
      items.push(<group key="s" position={[0, 1.0, 0]}><B p={[0, 0, 0]} s={[1.9, 1.9, 1.5]} m={m.white} /><mesh geometry={tor} material={m.dark} scale={[0.75, 0.75, 0.75]} /></group>, <B key="t" p={[w * 0.18, 0.55, 0.9]} s={[0.6, 0.12, 2.0]} m={m.teal} />)
      break
    case 'pharmacy':
      for (let i = 0; i < 4; i++) items.push(<B key={i} p={[-w / 2 + 0.7 + i * ((w - 1.4) / 3), 1.1, bz + back * 0.2]} s={[0.8, 2.2, 0.35]} m={i % 2 ? m.sage : m.wood} />)
      items.push(<B key="c" p={[0, 0.55, -back * 0.3]} s={[w * 0.7, 1.1, 0.6]} m={m.white} />)
      break
    case 'gym':
      for (let i = 0; i < 2; i++) items.push(<group key={i} position={[-w / 4 + i * (w / 2), 0, bz]}><B p={[0, 0.2, 0]} s={[0.7, 0.3, 1.4]} m={m.dark} /><B p={[0, 1.0, -back * 0.6]} s={[0.7, 0.1, 0.1]} m={m.steel} /></group>)
      items.push(<B key="m" p={[0, 0.03, -back * 0.5]} s={[w * 0.5, 0.05, 1.2]} m={m.teal} />)
      break
    default:
      break
  }
  return <group>{items}</group>
}
