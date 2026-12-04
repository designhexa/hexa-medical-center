import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { OverlayCanvas } from '@/engine/hotspot/HtmlOverlay'
import { CameraRig, type Goal } from '@/engine/explorer/CameraRig'
import { HotspotMarker } from '@/engine/hotspot/HotspotMarker'
import type { Hotspot } from '@/engine/hotspot'
import { Scanner, TableTop } from './MriScene'

export type EquipmentKind = 'mri' | 'ct' | 'usg' | 'xray' | 'lab'
type V3 = [number, number, number]

/** Model peralatan dari Blender (blender/mri-scanner.blend), satu GLB per alat di public/models/equipment. */
export const eqUrl = (k: 'ct' | 'usg' | 'xray' | 'lab') => `${import.meta.env.BASE_URL}models/equipment/${k}.glb`
export function useEq(k: 'ct' | 'usg' | 'xray' | 'lab') {
  const { scene } = useGLTF(eqUrl(k))
  return useMemo(() => {
    const root = scene.clone(true)
    root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
    return root
  }, [scene])
}
function Ct() {
  const root = useEq('ct')
  const ring = useMemo(() => root.getObjectByName('ct-ring'), [root])
  const table = useMemo(() => root.getObjectByName('ct-table'), [root])
  const z0 = useMemo(() => table?.position.z ?? 0, [table])
  useFrame(({ clock }) => {
    if (ring) ring.rotation.z = clock.elapsedTime * 2
    if (table) table.position.z = z0 - 0.5 + Math.sin(clock.elapsedTime * 0.6) * 0.5
  })
  return <primitive object={root} />
}
function MriModel() {
  const t = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (t.current) t.current.position.z = -0.5 + Math.sin(clock.elapsedTime * 0.6) * 0.7 })
  return (
    <group scale={0.75}>
      <Scanner />
      <group ref={t}><TableTop /></group>
    </group>
  )
}
function Usg() { return <primitive object={useEq('usg')} /> }
function XRay() { return <primitive object={useEq('xray')} /> }
function Lab() {
  const root = useEq('lab')
  const rotor = useMemo(() => root.getObjectByName('lab-rotor'), [root])
  useFrame((_, dt) => { if (rotor) rotor.rotation.y += dt * 4 })
  return <primitive object={root} />
}
for (const k of ['ct', 'usg', 'xray', 'lab'] as const) useGLTF.preload(eqUrl(k))

export const equipmentHotspots: Record<EquipmentKind, Hotspot[]> = {
  mri: [
    { id: 'm1', label: 'Terowongan magnet', title: 'Terowongan magnet (bore)', description: 'Medan magnet kuat dan gelombang radio digunakan untuk membentuk citra jaringan lunak.', position: [0, 1.2, 0.85], tag: 'MRI' },
    { id: 'm2', label: 'Meja pasien', title: 'Meja bergerak', description: 'Meja memposisikan bagian tubuh yang diperiksa pada pusat magnet.', position: [0, 0.85, 1.9], tag: 'MRI' },
    { id: 'm3', label: 'Rumah alat', title: 'Rumah alat', description: 'Melindungi komponen magnet dan kumparan gradien.', position: [1.1, 2.1, 0], tag: 'MRI' },
  ],
  ct: [
    { id: 'c1', label: 'Gantry', title: 'Gantry berputar', description: 'Sumber sinar-X dan detektor berputar mengelilingi pasien untuk membentuk citra potongan.', position: [0, 2.0, 0.4], tag: 'CT Scan' },
    { id: 'c2', label: 'Meja pasien', title: 'Meja pasien', description: 'Bergerak maju-mundur melalui gantry saat pemindaian.', position: [0, 0.95, 1.6], tag: 'CT Scan' },
  ],
  usg: [
    { id: 'u1', label: 'Layar', title: 'Layar pencitraan', description: 'Menampilkan citra waktu nyata dari gelombang suara yang dipantulkan jaringan.', position: [0, 1.9, -0.1], tag: 'USG' },
    { id: 'u2', label: 'Transduser', title: 'Transduser (probe)', description: 'Memancarkan dan menerima gelombang suara frekuensi tinggi; digerakkan operator di atas kulit.', position: [0.55, 1.22, 0.35], tag: 'USG' },
  ],
  xray: [
    { id: 'x1', label: 'Tabung sinar-X', title: 'Tabung sinar-X', description: 'Menghasilkan sinar-X berdosis terkendali; petugas memakai pelindung dan mengatur dosis.', position: [0, 2.5, 0.2], tag: 'Digital X-Ray' },
    { id: 'x2', label: 'Detektor digital', title: 'Detektor digital', description: 'Menangkap citra langsung secara digital sehingga hasil lebih cepat tersedia.', position: [1.35, 1.45, -1.1], tag: 'Digital X-Ray' },
  ],
  lab: [
    { id: 'l1', label: 'Sentrifus', title: 'Sentrifus', description: 'Memisahkan komponen sampel dengan putaran berkecepatan tinggi sebelum dianalisis.', position: [-1, 1.45, 0], tag: 'Laboratorium' },
    { id: 'l2', label: 'Analyzer', title: 'Alat analisis otomatis', description: 'Mengukur parameter sampel dan mengirim hasil ke sistem informasi laboratorium.', position: [0.5, 1.75, 0], tag: 'Laboratorium' },
  ],
}
const cams: Record<EquipmentKind, { pos: V3; target: V3 }> = {
  mri: { pos: [5, 3, 6], target: [0, 1.2, 0.3] }, ct: { pos: [5, 3, 6], target: [0, 1.2, 0.3] }, usg: { pos: [3.4, 2.4, 4.4], target: [-0.4, 0.9, 0] },
  xray: { pos: [5, 3.8, 5], target: [0, 1.3, 0] }, lab: { pos: [4, 2.8, 4], target: [0, 1.0, 0] },
}

export default function EquipmentViewer({ kind, reduced }: { kind: EquipmentKind; reduced: boolean }) {
  const controls = useRef<import('three-stdlib').OrbitControls | null>(null)
  const [active, setActive] = useState<string | null>(null)
  const [focus, setFocus] = useState<Hotspot | null>(null)
  useEffect(() => { setActive(null); setFocus(null) }, [kind])
  const goal: Goal = useMemo(() => {
    if (focus) { const [x, y, z] = focus.position; return { target: new THREE.Vector3(x, y - 0.2, z), pos: new THREE.Vector3(x + 2.6, y + 1.2, z + 3.2) } }
    const c = cams[kind]; return { pos: new THREE.Vector3(...c.pos), target: new THREE.Vector3(...c.target) }
  }, [kind, focus])
  return (
    <div className="relative h-full w-full">
      <OverlayCanvas dpr={[1, 1.6]} camera={{ fov: 34, position: cams[kind].pos }} gl={{ antialias: true, alpha: true }} style={{ touchAction: 'pan-y' }} aria-label={`Model 3D peralatan: ${kind}`}>
        <hemisphereLight args={['#ffffff', '#b8d5c5', 1.3]} />
        <directionalLight position={[5, 8, 6]} intensity={2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><circleGeometry args={[5, 48]} /><meshStandardMaterial color="#cfe3da" /></mesh>
        <group key={kind}>{kind === 'mri' && <MriModel />}{kind === 'ct' && <Ct />}{kind === 'usg' && <Usg />}{kind === 'xray' && <XRay />}{kind === 'lab' && <Lab />}</group>
        {equipmentHotspots[kind].map((h, i) => <HotspotMarker key={h.id} hotspot={h} index={i} active={active === h.id} onSelect={(x) => { setActive(x.id); setFocus(x) }} />)}
        <OrbitControls ref={controls as never} makeDefault enableDamping enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2.1} autoRotate={!reduced && !focus} autoRotateSpeed={0.8} />
        <CameraRig goal={goal} nonce={`${kind}|${focus?.id}`} reduced={reduced} controls={controls} />
      </OverlayCanvas>
      {focus && (
        <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur sm:right-auto sm:max-w-xs" role="status">
          <p className="eyebrow">{focus.tag}</p><p className="font-display font-bold text-teal-deep">{focus.title}</p><p className="mt-1 text-sm text-ink/70">{focus.description}</p>
          <button className="mt-2 text-xs font-semibold text-teal underline" onClick={() => { setFocus(null); setActive(null) }}>Kembali ke tampilan utama</button>
        </div>
      )}
    </div>
  )
}
