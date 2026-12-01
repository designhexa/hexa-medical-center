import * as THREE from 'three'
import type { LaidOutRoom } from './types'

export interface Mats { white: THREE.Material; wood: THREE.Material; teal: THREE.Material; dark: THREE.Material; sage: THREE.Material; green: THREE.Material; leaf: THREE.Material; steel: THREE.Material; water: THREE.Material; warm: THREE.Material; alert: THREE.Material }
const box = new THREE.BoxGeometry(1, 1, 1)
const cyl = new THREE.CylinderGeometry(1, 1, 1, 20)
const cone = new THREE.ConeGeometry(1, 1, 8)
const sph = new THREE.SphereGeometry(1, 14, 12)
const tor = new THREE.TorusGeometry(1, 0.28, 16, 36)

type V3 = [number, number, number]
export const B = ({ p, s, m, r }: { p: V3; s: V3; m: THREE.Material; r?: V3 }) => <mesh geometry={box} material={m} position={p} scale={s} rotation={r} />
const C = ({ p, s, m }: { p: V3; s: V3; m: THREE.Material }) => <mesh geometry={cyl} material={m} position={p} scale={s} />

export function Tree({ p, s = 1, m }: { p: V3; s?: number; m: Pick<Mats, 'wood' | 'leaf' | 'green'> }) {
  return (
    <group position={p} scale={s}>
      <C p={[0, 0.45, 0]} s={[0.07, 0.9, 0.07]} m={m.wood} />
      <mesh geometry={sph} material={m.leaf} position={[0, 1.25, 0]} scale={[0.62, 0.55, 0.62]} />
      <mesh geometry={sph} material={m.green} position={[0.28, 1.0, 0.1]} scale={[0.4, 0.36, 0.4]} />
    </group>
  )
}
export const Pine = ({ p, s = 1, m }: { p: V3; s?: number; m: Mats['leaf'] }) => (
  <group position={p} scale={s}><mesh geometry={cone} material={m} position={[0, 1.1, 0]} scale={[0.55, 1.6, 0.55]} /></group>
)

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
