import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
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

export function Scanner() {
  const geo = useMemo(() => {
    const w = 3.1, h = 3.0, r = 0.35
    const s = new THREE.Shape()
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2)
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.66, 0, Math.PI * 2, true); s.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 40 })
    g.translate(0, 0, -0.9)
    return g
  }, [])
  return (
    <group position={[0, 1.6, 0]}>
      <mesh geometry={geo} material={M.shell} />
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.shell}><cylinderGeometry args={[0.66, 0.66, 1.9, 48, 1, true]} /></mesh>
      <mesh position={[0, 0, 0.95]} material={M.teal}><torusGeometry args={[0.7, 0.035, 12, 64]} /></mesh>
      <mesh position={[0, 1.3, 0.93]} material={M.teal} scale={[0.8, 0.08, 0.02]} geometry={box} />
      <mesh position={[0, -1.52, 0]} material={M.dark} scale={[2.9, 0.12, 1.7]} geometry={box} />
    </group>
  )
}
function Patient({ visible }: { visible: boolean }) {
  return (
    <group visible={visible} position={[0, 0.2, -0.35]}>
      <mesh material={M.gown} position={[0, 0, 0.35]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.2, 0.7, 6, 14]} /></mesh>
      <mesh material={M.gown} position={[-0.1, -0.02, 1.15]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.075, 0.85, 6, 10]} /></mesh>
      <mesh material={M.gown} position={[0.1, -0.02, 1.15]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.075, 0.85, 6, 10]} /></mesh>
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
    if (table.current) table.current.position.z = 1.9 - cur.current * 2.5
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
      <group position={[0, 1.6, 0]}>{[0, 1, 2].map((i) => <mesh key={i} ref={(m) => { if (m) rings.current[i] = m }} material={M.glow.clone()} visible={false}><torusGeometry args={[0.55, 0.012, 8, 64]} /></mesh>)}</group>
      {/* meja */}
      <group ref={table} position={[0, 0, 1.9]}>
        <mesh position={[0, 0.95, 0]} material={M.white} scale={[0.72, 0.1, 2.9]} geometry={box} />
        <mesh position={[0, 0.985, 0]} material={M.teal} scale={[0.5, 0.02, 2.5]} geometry={box} />
        <mesh position={[0, 0.5, 0.8]} material={M.dark} scale={[0.5, 0.9, 0.6]} geometry={box} />
        <group ref={patient} position={[0, 0.8, 0]}><Patient visible /></group>
      </group>
      <mesh position={[0, 0.5, 0.8]} material={M.dark} scale={[0.5, 0.9, 0.5]} geometry={box} visible={false} />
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
