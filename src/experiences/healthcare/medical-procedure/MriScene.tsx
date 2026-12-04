import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { OverlayCanvas } from '@/engine/hotspot/HtmlOverlay'
import { CameraRig, type Goal } from '@/engine/explorer/CameraRig'
import { HotspotMarker } from '@/engine/hotspot/HotspotMarker'
import type { Hotspot } from '@/engine/hotspot'
import type { MriStep } from '@/data/procedures'

const M = {
  white: new THREE.MeshStandardMaterial({ color: '#f6f6f1', roughness: 0.5 }),
  shell: new THREE.MeshStandardMaterial({ color: '#eef3f0', roughness: 0.35, metalness: 0.1, side: THREE.DoubleSide }),
  teal: new THREE.MeshStandardMaterial({ color: '#087f83', roughness: 0.5 }),
  dark: new THREE.MeshStandardMaterial({ color: '#172b30', roughness: 0.4 }),
  floor: new THREE.MeshStandardMaterial({ color: '#dbe7e1', roughness: 0.9 }),
  wall: new THREE.MeshStandardMaterial({ color: '#f1f5f1', roughness: 0.95 }),
  wood: new THREE.MeshStandardMaterial({ color: '#b98f63', roughness: 0.6 }),
  glass: new THREE.MeshStandardMaterial({ color: '#8ec9cb', transparent: true, opacity: 0.25, roughness: 0.1 }),
  gown: new THREE.MeshStandardMaterial({ color: '#b8d5c5', roughness: 0.8 }),
  skin: new THREE.MeshStandardMaterial({ color: '#e6c9ae', roughness: 0.8 }),
  glow: new THREE.MeshBasicMaterial({ color: '#19d3d6', transparent: true, opacity: 0.6, depthWrite: false }),
}
const box = new THREE.BoxGeometry(1, 1, 1)

/** Model MRI dari Blender (blender/mri-scanner.blend). Node: `gantry`, `table-base` (diam), `table` (meja geser, posisi istirahat z=1.9). */
export const MRI_GLB = `${import.meta.env.BASE_URL}models/mri-scanner.glb`
function useMriNode(name: string) {
  const { scene } = useGLTF(MRI_GLB)
  return useMemo(() => {
    const n = scene.getObjectByName(name)?.clone(true) ?? new THREE.Group()
    n.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
    return n
  }, [scene, name])
}
/** Gantry + pedestal meja (keduanya diam). */
export function Scanner() {
  const gantry = useMriNode('gantry')
  const base = useMriNode('table-base')
  return <group><primitive object={gantry} /><primitive object={base} /></group>
}
/** Papan meja geser. Dimodelkan pada posisi istirahat; geser dengan mengubah position.z grup induk (0 = di luar, negatif = masuk bore). */
export function TableTop() {
  const top = useMriNode('table')
  return <primitive object={top} />
}
useGLTF.preload(MRI_GLB)

/** Figur pasien berbaring; titik asal di permukaan alas, kepala ke arah -z. */
export function Patient({ visible }: { visible: boolean }) {
  return (
    <group visible={visible} position={[0, 0.2, -0.35]}>
      <mesh material={M.gown} position={[0, -0.07, 0.35]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.65]}><capsuleGeometry args={[0.2, 0.7, 6, 14]} /></mesh>
      <mesh material={M.gown} position={[-0.1, -0.11, 1.15]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.075, 0.85, 6, 10]} /></mesh>
      <mesh material={M.gown} position={[0.1, -0.11, 1.15]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.075, 0.85, 6, 10]} /></mesh>
      <mesh material={M.skin} position={[0, 0.03, -0.38]}><sphereGeometry args={[0.17, 20, 16]} /></mesh>
      <mesh material={M.teal} position={[0, 0.06, -0.4]} scale={[1.02, 1.02, 1.02]}><sphereGeometry args={[0.18, 20, 16, 0, Math.PI * 2, 0, 0.7]} /></mesh>
    </group>
  )
}

function Room({ stepRef }: { stepRef: React.MutableRefObject<MriStep> }) {
  const table = useRef<THREE.Group>(null)
  const cur = useRef(0)
  const patient = useRef<THREE.Group>(null)
  const rings = useRef<THREE.Mesh[]>([])
  useFrame(({ clock }, dt) => {
    const s = stepRef.current
    cur.current += (s.table - cur.current) * (1 - Math.exp(-dt * 1.6))
    if (table.current) table.current.position.z = -cur.current * 2.5
    if (patient.current) patient.current.visible = s.patient
    const t = clock.elapsedTime
    rings.current.forEach((m, i) => { if (!m) return; m.visible = !!s.scan; const ph = (t * 0.7 + i / 3) % 1; m.position.z = -0.8 + ph * 1.6; m.scale.setScalar(1 + Math.sin(ph * Math.PI) * 0.12); (m.material as THREE.MeshBasicMaterial).opacity = Math.sin(ph * Math.PI) * 0.7 })
  })
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor}><planeGeometry args={[14, 10]} /></mesh>
      <mesh position={[0, 2.2, -3.6]} material={M.wall} scale={[14, 4.4, 0.2]} geometry={box} />
      <mesh position={[-5.2, 2.2, 0.5]} material={M.wall} scale={[0.2, 4.4, 8]} geometry={box} />
      {/* ambient glow panel */}
      <mesh position={[0, 3.6, -3.45]} scale={[5, 0.2, 0.05]} geometry={box}><meshBasicMaterial color="#b8e8e3" /></mesh>
      {/* loker */}
      {[0, 1, 2].map((i) => <mesh key={i} position={[-4.9, 1.1, -0.4 + i * 0.9]} material={i % 2 ? M.teal : M.white} scale={[0.5, 2.2, 0.8]} geometry={box} />)}
      {/* jendela ruang kendali */}
      <mesh position={[2.9, 1.7, -0.6]} material={M.glass} scale={[0.06, 1.6, 3.6]} geometry={box} />
      <mesh position={[2.9, 0.45, -0.6]} material={M.white} scale={[0.2, 0.9, 3.6]} geometry={box} />
      <mesh position={[2.9, 3.0, -0.6]} material={M.white} scale={[0.2, 1.4, 3.6]} geometry={box} />
      <mesh position={[3.9, 0.4, -1.5]} material={M.wood} scale={[1, 0.8, 2]} geometry={box} />
      <mesh position={[3.9, 1.0, -1.5]} material={M.dark} scale={[0.1, 0.5, 0.9]} geometry={box} rotation={[0, 0, 0.1]} />
      <Scanner />
      {/* ring scan terhubung ke posisi scanner */}
      <group position={[0, 1.6, 0]}>{[0, 1, 2].map((i) => <mesh key={i} ref={(m) => { if (m) rings.current[i] = m }} material={M.glow.clone()} visible={false}><torusGeometry args={[0.68, 0.012, 8, 64]} /></mesh>)}</group>
      {/* meja: hanya papan yang bergeser; pedestal ikut Scanner dan diam */}
      <group ref={table}>
        <TableTop />
        <group ref={patient} position={[0, 1.02, 1.9]}><Patient visible /></group>
      </group>
    </group>
  )
}

export interface MriSceneProps {
  step: MriStep
  hotspots: Hotspot[]
  activeHotspot: string | null
  onSelectHotspot: (h: Hotspot) => void
  reduced: boolean
  nonce: number
  focusPoint?: { position: [number, number, number]; target: [number, number, number] } | null
}
export default function MriScene({ step, hotspots, activeHotspot, onSelectHotspot, reduced, nonce, focusPoint }: MriSceneProps) {
  const stepRef = useRef(step)
  useEffect(() => { stepRef.current = step }, [step])
  const controls = useRef<import('three-stdlib').OrbitControls | null>(null)
  const goal: Goal = useMemo(() => focusPoint ? { pos: new THREE.Vector3(...focusPoint.position), target: new THREE.Vector3(...focusPoint.target) } : { pos: new THREE.Vector3(...step.target).add(new THREE.Vector3(...step.cam).sub(new THREE.Vector3(...step.target)).multiplyScalar(1.4)), target: new THREE.Vector3(...step.target) }, [step, focusPoint])
  return (
    <OverlayCanvas dpr={[1, 1.6]} camera={{ fov: 34, position: step.cam, near: 0.3, far: 100 }} gl={{ antialias: true, alpha: true }} aria-label="Visualisasi 3D ruang pemeriksaan MRI" onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping }}>
      <hemisphereLight args={['#ffffff', '#b8d5c5', 1.3]} />
      <directionalLight position={[6, 9, 7]} intensity={2} color="#fff4e0" />
      <pointLight position={[0, 2.4, 0.5]} intensity={8} color="#9de6e2" distance={7} />
      <Room stepRef={stepRef} />
      {hotspots.map((h, i) => <HotspotMarker key={h.id} hotspot={h} index={i} active={activeHotspot === h.id} onSelect={onSelectHotspot} />)}
      <OrbitControls ref={controls as never} makeDefault enableDamping enablePan={false} minDistance={2.5} maxDistance={14} maxPolarAngle={Math.PI / 2.05} />
      <CameraRig goal={goal} nonce={`${step.id}|${nonce}|${focusPoint ? 'f' : ''}`} reduced={reduced} controls={controls} />
    </OverlayCanvas>
  )
}
