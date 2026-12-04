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

function RoomModel({ tier, hotspots, active, onSelect, onAnchors }: { tier: RoomTier; hotspots: Hotspot[]; active: string | null; onSelect: (h: Hotspot) => void; onAnchors: (a: Anchors) => void }) {
  const { scene } = useGLTF(roomUrl(tier.id))
  const root = useMemo(() => scene.clone(true), [scene])
  const anchors = useMemo(() => {
    const out: Anchors = {}
    root.updateMatrixWorld(true)
    root.traverse((o) => {
      const m = /^hs-([a-z]+)/.exec(o.name)
      if (m) { const v = o.getWorldPosition(new THREE.Vector3()); out[m[1]] = [v.x, v.y, v.z] }
    })
    return out
  }, [root])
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
