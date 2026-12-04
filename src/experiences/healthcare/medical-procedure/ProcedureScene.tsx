import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { OverlayCanvas } from '@/engine/hotspot/HtmlOverlay'
import { CameraRig, type Goal } from '@/engine/explorer/CameraRig'
import { HotspotMarker } from '@/engine/hotspot/HotspotMarker'
import type { Hotspot } from '@/engine/hotspot'
import type { GuideKind, GuideStep } from '@/data/procedureGuides'
import { useEq } from './EquipmentViewer'
import { Patient } from './Patient'

type StepRef = React.MutableRefObject<GuideStep>
const NAMES: Record<GuideKind, string> = { ct: 'CT Scan', usg: 'USG', xray: 'Digital X-Ray', lab: 'laboratorium' }
const ease = (dt: number, k = 1.6) => 1 - Math.exp(-dt * k)

function CtModel({ stepRef }: { stepRef: StepRef }) {
  const root = useEq('ct')
  const ring = useMemo(() => root.getObjectByName('ct-ring'), [root])
  const table = useMemo(() => root.getObjectByName('ct-table'), [root])
  const z0 = useMemo(() => table?.position.z ?? 0, [table])
  const patient = useRef<THREE.Group>(null)
  const cur = useRef(0)
  const spin = useRef(0)
  useFrame((_, dt) => {
    const s = stepRef.current
    cur.current += ((s.table ?? 0) - cur.current) * ease(dt)
    spin.current += ((s.active ? 4 : 0) - spin.current) * ease(dt, 2)
    if (ring) ring.rotation.z += spin.current * dt
    if (table) table.position.z = z0 - cur.current * 1.5
    if (patient.current) { patient.current.position.z = 1.18 - cur.current * 1.5; patient.current.visible = !!s.patient }
  })
  return <><primitive object={root} /><group ref={patient} position={[0, 1.02, 1.18]}><Patient /></group></>
}

function UsgModel({ stepRef }: { stepRef: StepRef }) {
  const root = useEq('usg')
  const probe = useMemo(() => root.getObjectByName('usg-probe'), [root])
  const rest = useMemo(() => probe?.position.clone() ?? new THREE.Vector3(), [probe])
  const patient = useRef<THREE.Group>(null)
  const k = useRef(0)
  useFrame(({ clock }, dt) => {
    const s = stepRef.current
    k.current += ((s.active ? 1 : 0) - k.current) * ease(dt, 2)
    if (patient.current) patient.current.visible = !!s.patient
    if (probe) {
      const t = clock.elapsedTime
      // perut pasien yang bersandar ±30°
      const target = new THREE.Vector3(-1.96 + Math.sin(t * 0.9) * 0.06, 0.86, -0.06 + Math.cos(t * 0.7) * 0.07)
      probe.position.lerpVectors(rest, target, k.current)
      probe.rotation.x = -k.current * 0.5
    }
  })
  return <><primitive object={root} /><group ref={patient} position={[-2, 0.586, -0.08]}><Patient recline={0.52} headLift={0} /></group></>
}

function XrayModel({ stepRef }: { stepRef: StepRef }) {
  const root = useEq('xray')
  const patient = useRef<THREE.Group>(null)
  const beam = useRef<THREE.Mesh>(null)
  const k = useRef(0)
  useFrame(({ clock }, dt) => {
    const s = stepRef.current
    k.current += ((s.active ? 1 : 0) - k.current) * ease(dt, 3)
    if (patient.current) patient.current.visible = !!s.patient
    if (beam.current) {
      const flash = s.id === 'capture' ? 0.5 + 0.5 * Math.max(0, Math.sin(clock.elapsedTime * 3)) ** 8 : 0
      ;(beam.current.material as THREE.MeshBasicMaterial).opacity = k.current * (0.16 + flash * 0.4)
      beam.current.visible = k.current > 0.01
    }
  })
  return (
    <>
      <primitive object={root} />
      <group ref={patient} position={[0, 0.745, 0.42]}><Patient headLift={0} /></group>
      {/* berkas cahaya kolimator dari tabung ke meja */}
      <mesh ref={beam} position={[0, 1.35, 0.2]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.42, 1.2, 4, 1, true]} /><meshBasicMaterial color="#fff4c2" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    </>
  )
}

function LabModel({ stepRef }: { stepRef: StepRef }) {
  const root = useEq('lab')
  const rotor = useMemo(() => root.getObjectByName('lab-rotor'), [root])
  const spin = useRef(0)
  useFrame((_, dt) => {
    spin.current += ((stepRef.current.active ? 9 : 0) - spin.current) * ease(dt, 1.2)
    if (rotor) rotor.rotation.y += spin.current * dt
  })
  return <primitive object={root} />
}

export interface ProcedureSceneProps { kind: GuideKind; step: GuideStep; hotspots: Hotspot[]; activeHotspot: string | null; onSelectHotspot: (h: Hotspot) => void; reduced: boolean; nonce: number }
export default function ProcedureScene({ kind, step, hotspots, activeHotspot, onSelectHotspot, reduced, nonce }: ProcedureSceneProps) {
  const stepRef = useRef(step)
  useEffect(() => { stepRef.current = step }, [step])
  const controls = useRef<import('three-stdlib').OrbitControls | null>(null)
  const goal: Goal = useMemo(() => {
    const t = new THREE.Vector3(...step.target)
    return { target: t, pos: new THREE.Vector3(...step.cam).sub(t).multiplyScalar(1.25).add(t) }
  }, [step])
  return (
    <OverlayCanvas dpr={[1, 1.6]} camera={{ fov: 34, position: step.cam, near: 0.2, far: 80 }} gl={{ antialias: true, alpha: true }} aria-label={`Visualisasi 3D pemeriksaan ${NAMES[kind]}`} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping }}>
      <hemisphereLight args={['#ffffff', '#b8d5c5', 1.3]} />
      <directionalLight position={[6, 9, 7]} intensity={2} color="#fff4e0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><circleGeometry args={[6, 64]} /><meshStandardMaterial color="#dbe7e1" roughness={0.9} /></mesh>
      {kind === 'ct' && <CtModel stepRef={stepRef} />}
      {kind === 'usg' && <UsgModel stepRef={stepRef} />}
      {kind === 'xray' && <XrayModel stepRef={stepRef} />}
      {kind === 'lab' && <LabModel stepRef={stepRef} />}
      {hotspots.map((h, i) => <HotspotMarker key={h.id} hotspot={h} index={i} active={activeHotspot === h.id} onSelect={onSelectHotspot} />)}
      <OrbitControls ref={controls as never} makeDefault enableDamping enablePan={false} minDistance={1.8} maxDistance={12} maxPolarAngle={Math.PI / 2.05} />
      <CameraRig goal={goal} nonce={`${kind}|${step.id}|${nonce}`} reduced={reduced} controls={controls} />
    </OverlayCanvas>
  )
}
