import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { OverlayCanvas } from '@/engine/hotspot/HtmlOverlay'
import type { MotionValue } from 'framer-motion'
import type { LaidOutModel, LaidOutRoom, Segment } from './types'
import { ProceduralBuilding, Grounds } from './ProceduralBuilding'
import { GlbBuilding } from './GlbBuilding'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { routeTo } from './layout'
import { CameraRig, type Goal } from './CameraRig'
import { useState } from 'react'

export interface ExplorerCanvasProps {
  model: LaidOutModel
  /** Nilai exploded (0..1) — angka tetap atau MotionValue (mis. dari scroll) */
  explode: number | MotionValue<number>
  isolatedFloor?: string | null
  isolationMode?: 'ghost' | 'hide'
  selectedRoomId?: string | null
  hoveredRoomId?: string | null
  transparentWalls?: boolean
  autoRotate?: boolean
  showRoute?: boolean
  routeFromId?: string
  resetNonce?: number
  zoomCmd?: { dir: 1 | -1; n: number }
  /** `embedded`: tidak menangkap scroll/zoom; cocok untuk section homepage */
  variant?: 'full' | 'embedded'
  reducedMotion?: boolean
  onSelectRoom?: (r: LaidOutRoom) => void
  onHoverRoom?: (id: string | null) => void
  onUserInteract?: () => void
}

function ZoomHandler({ cmd, controls }: { cmd?: { dir: 1 | -1; n: number }; controls: React.RefObject<import('three-stdlib').OrbitControls | null> }) {
  const { camera } = useThree()
  useEffect(() => {
    const c = controls.current
    if (!cmd || !cmd.n || !c) return
    const f = cmd.dir > 0 ? 0.78 : 1.28
    const v = camera.position.clone().sub(c.target).multiplyScalar(f)
    const len = Math.min(c.maxDistance, Math.max(c.minDistance, v.length()))
    camera.position.copy(c.target).add(v.setLength(len))
    c.update()
  }, [cmd, camera, controls])
  return null
}

function ExplodeDriver({ value, explodeRef, reduced }: { value: number | MotionValue<number>; explodeRef: React.MutableRefObject<number>; reduced: boolean }) {
  useFrame((_, dt) => {
    const t = typeof value === 'number' ? value : value.get()
    explodeRef.current = reduced ? t : explodeRef.current + (t - explodeRef.current) * (1 - Math.exp(-dt * 4.5))
  })
  return null
}

export default function ExplorerCanvas(p: ExplorerCanvasProps) {
  const { model, variant = 'full', reducedMotion = false } = p
  const explodeRef = useRef(typeof p.explode === 'number' ? p.explode : p.explode.get())
  const controls = useRef<import('three-stdlib').OrbitControls | null>(null)
  const [dpr, setDpr] = useState(1.5)
  const [fine, setFine] = useState(true)
  const wrap = useRef<HTMLDivElement>(null)
  const [aspect, setAspect] = useState(1.4)
  useEffect(() => { const el = wrap.current; if (!el) return; const ro = new ResizeObserver(([e]) => setAspect(e.contentRect.width / Math.max(1, e.contentRect.height))); ro.observe(el); return () => ro.disconnect() }, [])
  const fit = Math.min(1.9, Math.max(0.9, 1.25 / aspect))
  useEffect(() => { setFine(window.matchMedia('(pointer: fine)').matches) }, [])
  const H = model.spec.floorHeight, n = model.floors.length
  const embedded = variant === 'embedded'

  // tujuan di lantai lain: tampilkan hanya rute di lantai tujuan, sehingga panah dimulai dari tangga (bukan dari pintu depan)
  const segments: Segment[] = useMemo(() => {
    if (!p.selectedRoomId) return []
    const all = routeTo(model, p.selectedRoomId, p.routeFromId ?? 'entrance')
    return all.length > 1 ? all.slice(-1) : all
  }, [model, p.selectedRoomId, p.routeFromId])
  const sel = p.selectedRoomId ? model.roomById(p.selectedRoomId) : undefined
  const exTarget = typeof p.explode === 'number' ? p.explode : 0.6

  const goal: Goal = useMemo(() => {
    const ex = sel ? exTarget : exTarget
    if (sel) {
      const y = (sel.level - 1) * H * (1 + ex * 1.05)
      const target = new THREE.Vector3(sel.cx, y + 0.8, sel.cz)
      const side = sel.cx < 0 ? 1 : -1
      return { target, pos: new THREE.Vector3(sel.cx + side * 5.5, y + 11 * fit, sel.cz + 12.5 * fit) }
    }
    if (p.isolatedFloor && !embedded) {
      const f = model.floors.find((x) => x.id === p.isolatedFloor)!
      const y = (f.level - 1) * H * (1 + ex * 1.05)
      return { target: new THREE.Vector3(0, y + 0.5, 0), pos: new THREE.Vector3(15 * fit, y + 22 * fit, 26 * fit) }
    }
    const midY = ((n - 1) * H * (1 + ex * 1.05)) / 2 + 1.2
    const dist = (40 + ex * 12) * fit
    return { target: new THREE.Vector3(0, midY, 0), pos: new THREE.Vector3(dist * 0.72, midY + 12 + ex * 6, dist * 0.95) }
  }, [sel, p.isolatedFloor, exTarget, H, n, model.floors, fit])
  const nonce = `${p.selectedRoomId}|${p.isolatedFloor}|${p.resetNonce}|${Math.round(exTarget * 4)}`

  const procedural = (
        <ProceduralBuilding
            model={model}
            explodeRef={explodeRef}
            isolatedFloor={p.isolatedFloor ?? null}
            isolationMode={p.isolationMode ?? 'hide'}
            transparentWalls={!!p.transparentWalls}
            selectedRoomId={p.selectedRoomId ?? null}
            hoveredRoomId={p.hoveredRoomId ?? null}
            routeSegments={segments}
            showRoute={p.showRoute ?? true}
            showHotspots={!embedded && (!!p.isolatedFloor || exTarget > 0.3)}
            interactive={!embedded}
            onSelectRoom={(r) => p.onSelectRoom?.(r)}
            onHoverRoom={(id) => p.onHoverRoom?.(id)}
          />
  )
  return (
    <div ref={wrap} className="h-full w-full">
    <OverlayCanvas
      dpr={[1, dpr]}
      camera={{ fov: 34, position: goal.pos.toArray(), near: 0.5, far: 400 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ touchAction: embedded ? 'pan-y' : 'none' }}
      aria-label="Model 3D interaktif gedung rumah sakit"
      onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05 }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} />
      <hemisphereLight args={['#ffffff', '#b8d5c5', 1.25]} />
      <directionalLight position={[22, 38, 24]} intensity={2.1} color="#fff6e6" />
      <directionalLight position={[-24, 14, -16]} intensity={0.55} color="#bcd9ff" />
      <ExplodeDriver value={p.explode} explodeRef={explodeRef} reduced={reducedMotion} />
      <Suspense fallback={null}>
        <group>
          <Grounds model={model} />
          {model.spec.glbUrl ? (
            <ErrorBoundary fallback={procedural}>
              <Suspense fallback={null}>
                <GlbBuilding url={model.spec.glbUrl} model={model} explodeRef={explodeRef} isolatedFloor={p.isolatedFloor ?? null} selectedRoomId={p.selectedRoomId ?? null} onSelectRoom={(r) => p.onSelectRoom?.(r)} />
              </Suspense>
            </ErrorBoundary>
          ) : procedural}
        </group>
      </Suspense>
      <OrbitControls
        ref={controls as never}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={!embedded}
        enableZoom={!embedded}
        enableRotate={!embedded || fine}
        minDistance={8}
        maxDistance={140}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI / 2.05}
        autoRotate={!!p.autoRotate && !reducedMotion}
        autoRotateSpeed={0.9}
        onStart={p.onUserInteract}
      />
      <ZoomHandler cmd={p.zoomCmd} controls={controls} />
      <CameraRig goal={goal} nonce={nonce} reduced={reducedMotion} controls={controls} />
    </OverlayCanvas>
    </div>
  )
}
