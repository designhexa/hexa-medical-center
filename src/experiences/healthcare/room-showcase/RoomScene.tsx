import { useEffect, useMemo, useRef } from 'react'

import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { OverlayCanvas } from '@/engine/hotspot/HtmlOverlay'
import { CameraRig, type Goal } from '@/engine/explorer/CameraRig'
import { HotspotMarker } from '@/engine/hotspot/HotspotMarker'
import type { Hotspot } from '@/engine/hotspot'
import type { RoomTier } from '@/data/rooms'

const mat = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o })
const M = { floor: mat('#d9c9ad', { roughness: 0.6 }), wall: mat('#f4f5ef'), white: mat('#fbfbf7'), teal: mat('#087f83'), sage: mat('#b8d5c5'), wood: mat('#b98f63', { roughness: 0.55 }), dark: mat('#172b30'), glass: mat('#a6d8e6', { transparent: true, opacity: 0.35, roughness: 0.1 }), steel: mat('#c9d3d3', { metalness: 0.4 }), screen: new THREE.MeshBasicMaterial({ color: '#12363b' }), leaf: mat('#4a7d6c'), tile: mat('#e6eeec'), alert: mat('#e06a5f') }
const box = new THREE.BoxGeometry(1, 1, 1)
type V3 = [number, number, number]
const B = ({ p, s, m, r }: { p: V3; s: V3; m: THREE.Material; r?: V3 }) => <mesh geometry={box} material={m} position={p} scale={s} rotation={r} />

/** Ruang rawat inap prosedural; ukuran & isinya berubah sesuai kelas kamar. */
function RoomModel({ tier }: { tier: RoomTier }) {
  const { w, d } = tier.dims
  const hw = w / 2, hd = d / 2
  const bed = (x: number, z: number, k: number) => (
    <group key={k} position={[x, 0, z]}>
      <B p={[0, 0.3, 0]} s={[1, 0.14, 2.1]} m={M.steel} /><B p={[0, 0.48, 0.05]} s={[0.94, 0.22, 1.95]} m={M.white} /><B p={[0, 0.66, -0.75]} s={[0.55, 0.12, 0.35]} m={M.sage} /><B p={[0, 0.62, 0.45]} s={[0.94, 0.04, 1.0]} m={M.teal} /><B p={[0, 0.7, -1.08]} s={[1, 0.9, 0.07]} m={M.wood} />
    </group>
  )
  const bathW = 2.2
  return (
    <group>
      <B p={[0, -0.05, 0]} s={[w, 0.1, d]} m={M.floor} />
      <B p={[0, 1.6, -hd]} s={[w, 3.2, 0.12]} m={M.wall} />
      <B p={[-hw, 1.6, 0]} s={[0.12, 3.2, d]} m={M.wall} />
      {/* dinding kanan dengan jendela lebar */}
      <B p={[hw, 0.5, 0]} s={[0.12, 1.0, d]} m={M.wall} /><B p={[hw, 2.9, 0]} s={[0.12, 0.6, d]} m={M.wall} />
      <B p={[hw, 1.75, 0]} s={[0.04, 1.5, d - 0.6]} m={M.glass} />
      {/* kamar mandi */}
      <group position={[-hw + bathW / 2, 0, -hd + 1.1]}>
        <B p={[0, 1.6, 1.1]} s={[bathW, 3.2, 0.1]} m={M.tile} /><B p={[bathW / 2, 1.6, 0]} s={[0.1, 3.2, 2.2]} m={M.tile} />
        <B p={[-0.3, 0.25, -0.5]} s={[0.4, 0.5, 0.55]} m={M.white} /><B p={[0.5, 0.45, 0.3]} s={[0.8, 0.9, 0.04]} m={M.glass} />
      </group>
      {Array.from({ length: tier.beds }).map((_, i) => bed(0.2 + i * 1.3 - (tier.beds - 1) * 0.65, -hd + 1.3, i))}
      <B p={[-0.6, 0.3, -hd + 0.4]} s={[0.4, 0.6, 0.4]} m={M.wood} />
      {/* headwall: nurse call */}
      <B p={[-1.4, 1.2, -hd + 0.08]} s={[0.14, 0.14, 0.04]} m={M.alert} />
      {tier.hasTv && <><B p={[0.6, 1.9, -hd + 0.1]} s={[1.3, 0.75, 0.06]} m={M.dark} /><B p={[0.6, 1.9, -hd + 0.14]} s={[1.2, 0.65, 0.01]} m={M.screen} /></>}
      <B p={[1.8, 1.0, -hd + 0.3]} s={[0.9, 2.0, 0.55]} m={M.wood} />
      {tier.hasSofa && <group position={[hw - 1.3, 0, hd - 1.2]}><B p={[0, 0.3, 0]} s={[1.9, 0.5, 0.8]} m={M.sage} /><B p={[0, 0.65, 0.3]} s={[1.9, 0.5, 0.2]} m={M.sage} /></group>}
      {tier.hasPantry && <group position={[hw - 1.2, 0, -hd + 0.5]}><B p={[0, 0.45, 0]} s={[1.6, 0.9, 0.55]} m={M.white} /><B p={[0, 0.92, 0]} s={[1.65, 0.05, 0.6]} m={M.wood} /></group>}
      {tier.hasLiving && <group position={[hw - 2.2, 0, hd - 1.6]}><B p={[0, 0.2, 0]} s={[1.2, 0.4, 0.8]} m={M.wood} /><B p={[-1.3, 0.3, 0]} s={[0.8, 0.5, 1.4]} m={M.teal} /><B p={[0, 0.4, 1.0]} s={[1.6, 0.5, 0.7]} m={M.teal} /></group>}
      <mesh position={[hw + 0.9, 0.5, hd - 1]} material={M.leaf}><sphereGeometry args={[0.55, 14, 12]} /></mesh>
    </group>
  )
}

export interface RoomSceneProps { tier: RoomTier; hotspots: Hotspot[]; active: string | null; onSelect: (h: Hotspot) => void; reduced: boolean }
export default function RoomScene({ tier, hotspots, active, onSelect, reduced }: RoomSceneProps) {
  const controls = useRef<import('three-stdlib').OrbitControls | null>(null)
  const a = hotspots.find((h) => h.id === active)
  useEffect(() => undefined, [])
  const goal: Goal = useMemo(() => {
    if (a) { const [x, y, z] = a.position; return { target: new THREE.Vector3(x, y * 0.8, z), pos: new THREE.Vector3(x * 0.5 + 2.5, y + 1.3, z + 4.2) } }
    return { target: new THREE.Vector3(0, 0.9, 0), pos: new THREE.Vector3(tier.dims.w * 0.7 + 1.5, 3.8, tier.dims.d * 0.95 + 2.5) }
  }, [a, tier])
  return (
    <OverlayCanvas dpr={[1, 1.6]} camera={{ fov: 38, position: goal.pos.toArray() }} gl={{ antialias: true, alpha: true }} aria-label={`Ruang ${tier.name} — model 3D interaktif`}>
      <hemisphereLight args={['#ffffff', '#d9c9ad', 1.5]} />
      <directionalLight position={[6, 8, 5]} intensity={1.8} color="#fff1da" />
      <pointLight position={[0, 2.6, 0]} intensity={6} color="#fff6e6" distance={9} />
      <RoomModel tier={tier} />
      {hotspots.map((h, i) => <HotspotMarker key={h.id} hotspot={h} index={i} active={active === h.id} onSelect={onSelect} />)}
      <OrbitControls ref={controls as never} makeDefault enableDamping enablePan={false} minDistance={2.5} maxDistance={16} maxPolarAngle={Math.PI / 2.05} autoRotate={!reduced && !a} autoRotateSpeed={0.5} target={[0, 0.9, 0]} />
      <CameraRig goal={goal} nonce={`${tier.id}|${active}`} reduced={reduced} controls={controls} />
    </OverlayCanvas>
  )
}
