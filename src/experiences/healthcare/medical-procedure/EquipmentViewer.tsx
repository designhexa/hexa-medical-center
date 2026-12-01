import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { OverlayCanvas } from '@/engine/hotspot/HtmlOverlay'
import { CameraRig, type Goal } from '@/engine/explorer/CameraRig'
import { HotspotMarker } from '@/engine/hotspot/HotspotMarker'
import type { Hotspot } from '@/engine/hotspot'
import { Scanner } from './MriScene'

export type EquipmentKind = 'mri' | 'ct' | 'usg' | 'xray' | 'lab'
const mat = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, ...o })
const M = { white: mat('#f6f6f1'), shell: mat('#e8efec', { metalness: 0.1, roughness: 0.3 }), teal: mat('#087f83'), dark: mat('#172b30'), steel: mat('#c9d3d3', { metalness: 0.5, roughness: 0.3 }), sage: mat('#b8d5c5'), glass: mat('#8ec9cb', { transparent: true, opacity: 0.45 }), screen: new THREE.MeshBasicMaterial({ color: '#19d3d6' }), alert: mat('#e06a5f') }
const box = new THREE.BoxGeometry(1, 1, 1)
type V3 = [number, number, number]
const Bx = ({ p, s, m, r }: { p: V3; s: V3; m: THREE.Material; r?: V3 }) => <mesh geometry={box} material={m} position={p} scale={s} rotation={r} />

function Gantry({ ct }: { ct?: boolean }) {
  const ring = useRef<THREE.Mesh>(null)
  const tableG = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ring.current && ct) ring.current.rotation.z = clock.elapsedTime * 2
    if (tableG.current) tableG.current.position.z = 0.9 + Math.sin(clock.elapsedTime * 0.6) * 0.5
  })
  return (
    <group>
      <group position={[0, 1.2, 0]}>
        <mesh material={M.shell} scale={[1, 1, ct ? 0.55 : 1.4]}><torusGeometry args={[1.0, 0.65, 32, 64]} /></mesh>
        {ct ? <mesh ref={ring} material={M.teal} position={[0, 0, 0.32]}><torusGeometry args={[0.74, 0.03, 8, 64]} /></mesh> : <mesh material={M.teal} position={[0, 0, 1.0]}><torusGeometry args={[0.38, 0.03, 8, 48]} /></mesh>}
        <Bx p={[0, -1.1, 0]} s={[2.4, 0.5, ct ? 0.9 : 1.8]} m={M.shell} />
      </group>
      <group ref={tableG} position={[0, 0, 0.9]}>
        <Bx p={[0, 0.75, 0]} s={[0.7, 0.1, 2.8]} m={M.white} />
        <Bx p={[0, 0.78, 0]} s={[0.5, 0.02, 2.5]} m={M.teal} />
        <Bx p={[0, 0.38, 1.0]} s={[0.5, 0.75, 0.5]} m={M.dark} />
      </group>
    </group>
  )
}
function MriModel() {
  const t = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (t.current) t.current.position.z = 1.5 + Math.sin(clock.elapsedTime * 0.6) * 0.9 })
  return (
    <group scale={0.75}>
      <Scanner />
      <group ref={t} position={[0, 0, 1.5]}>
        <Bx p={[0, 0.95, 0]} s={[0.72, 0.1, 2.9]} m={M.white} /><Bx p={[0, 0.985, 0]} s={[0.5, 0.02, 2.5]} m={M.teal} /><Bx p={[0, 0.5, 0.9]} s={[0.5, 0.9, 0.5]} m={M.dark} />
      </group>
    </group>
  )
}
function Usg() {
  return (
    <group>
      <Bx p={[0, 0.35, 0]} s={[1.1, 0.7, 0.9]} m={M.white} />
      <Bx p={[0, 1.0, -0.1]} s={[0.12, 0.7, 0.12]} m={M.steel} />
      <Bx p={[0, 1.55, -0.1]} s={[1.1, 0.7, 0.08]} m={M.dark} r={[-0.15, 0, 0]} />
      <Bx p={[0, 1.55, -0.04]} s={[1.0, 0.6, 0.02]} m={M.screen as unknown as THREE.Material} r={[-0.15, 0, 0]} />
      <Bx p={[0, 0.75, 0.2]} s={[0.9, 0.05, 0.55]} m={M.teal} />
      <mesh position={[0.7, 0.8, 0.4]} material={M.sage}><capsuleGeometry args={[0.06, 0.28, 4, 10]} /></mesh>
      {[-0.4, 0.4].map((x) => <mesh key={x} position={[x, 0.07, 0]} rotation={[0, 0, Math.PI / 2]} material={M.dark}><cylinderGeometry args={[0.07, 0.07, 0.1, 12]} /></mesh>)}
      <Bx p={[-2, 0.45, 0.2]} s={[1.0, 0.18, 2.2]} m={M.sage} />
    </group>
  )
}
function XRay() {
  return (
    <group>
      <Bx p={[0, 3, 0]} s={[0.3, 0.2, 3.2]} m={M.steel} />
      <Bx p={[0, 2.6, -1.0]} s={[0.5, 0.6, 0.6]} m={M.white} />
      <Bx p={[0, 0.9, 0.2]} s={[1.3, 0.12, 2.4]} m={M.white} />
      <Bx p={[0, 0.45, 0.2]} s={[0.6, 0.9, 0.9]} m={M.dark} />
      <Bx p={[0, 0.8, 0.2]} s={[1.1, 0.04, 2.1]} m={M.teal} />
      <Bx p={[-1.5, 1.2, 0.9]} s={[0.15, 2.4, 1.1]} m={M.glass} />
    </group>
  )
}
function Lab() {
  const rot = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => { if (rot.current) rot.current.rotation.y += dt * 4 })
  return (
    <group>
      <Bx p={[0, 0.45, 0]} s={[3.6, 0.9, 1.2]} m={M.white} />
      <Bx p={[-1, 1.1, 0]} s={[1.0, 0.7, 0.9]} m={M.shell} />
      <mesh ref={rot} position={[-1, 1.5, 0]} material={M.teal}><cylinderGeometry args={[0.35, 0.35, 0.12, 24]} /></mesh>
      <Bx p={[0.5, 1.2, 0]} s={[1.2, 0.8, 0.9]} m={M.dark} />
      <Bx p={[0.5, 1.2, 0.46]} s={[0.8, 0.4, 0.02]} m={M.screen as unknown as THREE.Material} />
      {Array.from({ length: 10 }).map((_, i) => <mesh key={i} position={[1.2 + (i % 5) * 0.12, 1.0, -0.2 + Math.floor(i / 5) * 0.2]} material={i % 2 ? M.teal : M.sage}><cylinderGeometry args={[0.04, 0.04, 0.32, 8]} /></mesh>)}
    </group>
  )
}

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
    { id: 'u2', label: 'Transduser', title: 'Transduser (probe)', description: 'Memancarkan dan menerima gelombang suara frekuensi tinggi; digerakkan operator di atas kulit.', position: [0.7, 1.1, 0.4], tag: 'USG' },
  ],
  xray: [
    { id: 'x1', label: 'Tabung sinar-X', title: 'Tabung sinar-X', description: 'Menghasilkan sinar-X berdosis terkendali; petugas memakai pelindung dan mengatur dosis.', position: [0, 3.0, -1.0], tag: 'Digital X-Ray' },
    { id: 'x2', label: 'Detektor digital', title: 'Detektor digital', description: 'Menangkap citra langsung secara digital sehingga hasil lebih cepat tersedia.', position: [0, 1.1, 0.2], tag: 'Digital X-Ray' },
  ],
  lab: [
    { id: 'l1', label: 'Sentrifus', title: 'Sentrifus', description: 'Memisahkan komponen sampel dengan putaran berkecepatan tinggi sebelum dianalisis.', position: [-1, 1.9, 0], tag: 'Laboratorium' },
    { id: 'l2', label: 'Analyzer', title: 'Alat analisis otomatis', description: 'Mengukur parameter sampel dan mengirim hasil ke sistem informasi laboratorium.', position: [0.5, 1.9, 0], tag: 'Laboratorium' },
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
        <group key={kind}>{kind === 'mri' && <MriModel />}{kind === 'ct' && <Gantry ct />}{kind === 'usg' && <Usg />}{kind === 'xray' && <XRay />}{kind === 'lab' && <Lab />}</group>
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
