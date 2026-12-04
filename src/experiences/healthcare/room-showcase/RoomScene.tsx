import { Suspense, useEffect, useMemo, useRef, useState } from 'react'

import { OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { OverlayCanvas } from '@/engine/hotspot/HtmlOverlay'
import { CameraRig, type Goal } from '@/engine/explorer/CameraRig'
import { HotspotMarker } from '@/engine/hotspot/HotspotMarker'
import type { Hotspot } from '@/engine/hotspot'
import type { RoomTier } from '@/data/rooms'

/** Model kamar dari Blender (blender/mri-scanner.blend, collection RM_<tier>): public/models/rooms/<tier>.glb.
 *  Empty `hs-<id>` di dalam GLB menandai posisi hotspot (bed, bath, tv, nurse, window, wardrobe, sofa). */
const roomUrl = (id: string) => `${import.meta.env.BASE_URL}models/rooms/${id}.glb`
useGLTF.preload(roomUrl('standard'))

type Anchors = Record<string, [number, number, number]>

/**
 * Penyesuaian tata letak model GLB (tanpa mengekspor ulang dari Blender):
 * TV dipindah dari dinding sisi pintu ke dinding kamar mandi di samping bed, dan posisi lamanya diganti daun pintu.
 * Nilai per kelas diambil dari geometri GLB: dinding kamar mandi (x), ujung depan kamar mandi (z), dinding sisi pintu (x).
 */
const LAYOUT: Record<string, { bathX: number; bathFrontZ: number; doorWallX: number }> = {
  standard: { bathX: -0.8, bathFrontZ: -0.4, doorWallX: -2.7 },
  deluxe: { bathX: -1.0, bathFrontZ: -0.6, doorWallX: -3.1 },
  vip: { bathX: -1.2, bathFrontZ: -0.8, doorWallX: -3.5 },
  suite: { bathX: -1.6, bathFrontZ: -0.8, doorWallX: -4.2 },
}
const TV_MATS = ['mri_dark', 'eq_screen']
function relayout(root: THREE.Object3D, tierId: string): { tv?: [number, number, number] } {
  const L = LAYOUT[tierId]
  if (!L) return {}
  const tv: THREE.Mesh[] = []
  root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if ((o as THREE.Mesh).isMesh && m && TV_MATS.includes(m.name)) tv.push(o as THREE.Mesh) })
  if (!tv.length) return {}
  const box = new THREE.Box3()
  tv.forEach((m) => box.expandByObject(m))
  const c = box.getCenter(new THREE.Vector3())
  // TV menghadap +x seperti semula; tempel di muka timur dinding kamar mandi, dekat ujung depannya (sejajar sisi bed)
  const dx = L.bathX + 0.06 - box.min.x
  const dz = L.bathFrontZ - 0.55 - c.z
  tv.forEach((m) => { m.position.x += dx; m.position.z += dz })
  // daun pintu di posisi TV lama
  const door = new THREE.Group()
  door.name = 'door-added'
  const wood = new THREE.MeshStandardMaterial({ color: '#b98f63', roughness: 0.6 })
  const frame = new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: 0.5 })
  const steel = new THREE.MeshStandardMaterial({ color: '#c9d3d3', roughness: 0.35, metalness: 0.6 })
  const add = (mat: THREE.Material, p: [number, number, number], s: [number, number, number]) => { const mm = new THREE.Mesh(new THREE.BoxGeometry(...s), mat); mm.position.set(...p); door.add(mm) }
  const x = L.doorWallX + 0.03, W = 0.95, H = 2.1
  add(frame, [x, H / 2 + 0.05, 0], [0.06, H + 0.1, W + 0.14])
  add(wood, [x + 0.02, H / 2, 0], [0.05, H - 0.02, W - 0.02])
  add(frame, [x + 0.05, 1.55, 0], [0.012, 0.5, 0.18]) // kaca intip
  add(steel, [x + 0.08, 1.0, W / 2 - 0.12], [0.05, 0.04, 0.16]) // gagang
  door.position.z = c.z
  root.add(door)
  return { tv: [c.x + dx + 0.2, c.y, c.z + dz] }
}
function RoomModel({ tier, hotspots, active, onSelect, onAnchors }: { tier: RoomTier; hotspots: Hotspot[]; active: string | null; onSelect: (h: Hotspot) => void; onAnchors: (a: Anchors) => void }) {
  const { scene } = useGLTF(roomUrl(tier.id))
  const { root, moved } = useMemo(() => { const r = scene.clone(true); return { root: r, moved: relayout(r, tier.id) } }, [scene, tier.id])
  const anchors = useMemo(() => {
    const out: Anchors = {}
    root.updateMatrixWorld(true)
    root.traverse((o) => {
      const m = /^hs-([a-z]+)/.exec(o.name)
      if (m) { const v = o.getWorldPosition(new THREE.Vector3()); out[m[1]] = [v.x, v.y, v.z] }
    })
    if (moved.tv) out.tv = moved.tv
    return out
  }, [root, moved])
  useEffect(() => { onAnchors(anchors) }, [anchors, onAnchors])
  const placed = useMemo(() => hotspots.map((h) => anchors[h.id] ? { ...h, position: anchors[h.id] } : h), [hotspots, anchors])
  return (
    <>
      <primitive object={root} />
      {placed.map((h, i) => <HotspotMarker key={h.id} hotspot={h} index={i} active={active === h.id} onSelect={onSelect} />)}
    </>
  )
}

export interface RoomSceneProps { tier: RoomTier; hotspots: Hotspot[]; active: string | null; onSelect: (h: Hotspot) => void; reduced: boolean }
export default function RoomScene({ tier, hotspots, active, onSelect, reduced }: RoomSceneProps) {
  const controls = useRef<import('three-stdlib').OrbitControls | null>(null)
  const [anchors, setAnchors] = useState<Anchors>({})
  const found = hotspots.find((h) => h.id === active)
  const a = found && anchors[found.id] ? { ...found, position: anchors[found.id] } : found
  const goal: Goal = useMemo(() => {
    if (a) { const [x, y, z] = a.position; return { target: new THREE.Vector3(x, y * 0.8, z), pos: new THREE.Vector3(x * 0.5 + 2.5, y + 1.3, z + 4.2) } }
    return { target: new THREE.Vector3(0, 0.9, 0), pos: new THREE.Vector3(tier.dims.w * 0.7 + 1.5, 3.8, tier.dims.d * 0.95 + 2.5) }
  }, [a, tier])
  return (
    <OverlayCanvas dpr={[1, 1.6]} camera={{ fov: 38, position: goal.pos.toArray() }} gl={{ antialias: true, alpha: true }} aria-label={`Ruang ${tier.name} — model 3D interaktif`}>
      <hemisphereLight args={['#ffffff', '#d9c9ad', 1.5]} />
      <directionalLight position={[6, 8, 5]} intensity={1.8} color="#fff1da" />
      <pointLight position={[0, 2.6, 0]} intensity={6} color="#fff6e6" distance={9} />
      <Suspense fallback={null}><RoomModel tier={tier} hotspots={hotspots} active={active} onSelect={onSelect} onAnchors={setAnchors} /></Suspense>
      <OrbitControls ref={controls as never} makeDefault enableDamping enablePan={false} minDistance={2.5} maxDistance={16} maxPolarAngle={Math.PI / 2.05} autoRotate={!reduced && !a} autoRotateSpeed={0.5} target={[0, 0.9, 0]} />
      <CameraRig goal={goal} nonce={`${tier.id}|${active}`} reduced={reduced} controls={controls} />
    </OverlayCanvas>
  )
}
