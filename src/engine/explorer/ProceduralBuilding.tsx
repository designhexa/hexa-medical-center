import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { HtmlOverlay as Html } from '@/engine/hotspot/HtmlOverlay'
import * as THREE from 'three'
import type { LaidOutFloor, LaidOutModel, LaidOutRoom, Segment } from './types'
import { stairGeom, unitGeom, UNIT_DOOR_W } from './layout'
import { Furniture, B, Tree, Pine, Palm, Shrub, type Mats } from './Furniture'
import { EntranceCanopy } from './EntranceCanopy'
import { RingRoad, ErEntrance, ringRoad } from './Site'
import { HotspotMarker } from '@/engine/hotspot/HotspotMarker'
import { categoryMeta } from '@/data/hospital'

const box = new THREE.BoxGeometry(1, 1, 1)
type Tag = 'wall' | 'facade' | undefined
function mk(color: string, o: { opacity?: number; roughness?: number; metalness?: number; tag?: Tag; emissive?: string } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.roughness ?? 0.75, metalness: o.metalness ?? 0.02, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1 })
  if (o.emissive) m.emissive = new THREE.Color(o.emissive)
  m.userData = { base: o.opacity ?? 1, tag: o.tag }
  return m
}
function makeMats(): Mats & { curtain: THREE.Material; wall: THREE.Material; slab: THREE.Material; glass: THREE.Material; fin: THREE.Material; core: THREE.Material; corridor: THREE.Material } {
  return {
    white: mk('#f6f6f1'), wood: mk('#b98f63', { roughness: 0.6 }), teal: mk('#087f83'), dark: mk('#172b30', { roughness: 0.4 }), sage: mk('#b8d5c5'),
    green: mk('#7fb08a'), leaf: mk('#4a7d6c'), steel: mk('#c9d3d3', { metalness: 0.4, roughness: 0.4 }), water: mk('#7ec3cf', { opacity: 0.85 }), warm: mk('#e9d6b4'), alert: mk('#e06a5f'),
    wall: mk('#fbfbf7', { tag: 'wall' }), slab: mk('#f2f2ec'), glass: mk('#6fb3b5', { opacity: 0.3, roughness: 0.1, metalness: 0.2, tag: 'facade' }),
    fin: mk('#b98f63', { tag: 'facade', roughness: 0.55 }), core: mk('#dfeae5', { tag: 'wall' }), corridor: mk('#e9efe9'),
    curtain: mk('#d9c7a4', { roughness: 0.95 }),
  }
}

export interface BuildingProps {
  model: LaidOutModel
  explodeRef: MutableRefObject<number>
  isolatedFloor: string | null
  isolationMode: 'ghost' | 'hide'
  transparentWalls: boolean
  selectedRoomId: string | null
  hoveredRoomId: string | null
  routeSegments: Segment[]
  showRoute: boolean
  showHotspots: boolean
  interactive: boolean
  onSelectRoom: (r: LaidOutRoom) => void
  onHoverRoom: (id: string | null) => void
}

export function ProceduralBuilding(p: BuildingProps) {
  const { model } = p
  const lengths = useMemo(() => p.routeSegments.map((s) => polyLength(s.points)), [p.routeSegments])
  const total = lengths.reduce((a, b) => a + b, 0)
  return (
    <group>
      {model.floors.map((f) => (
        <Floor key={f.id} floor={f} {...p} seg={p.routeSegments.map((s, i) => ({ s, i })).find(({ s }) => s.level === f.level)} segOffset={(() => { const idx = p.routeSegments.findIndex((s) => s.level === f.level); return idx <= 0 ? 0 : lengths.slice(0, idx).reduce((a, b) => a + b, 0) })()} segLen={(() => { const idx = p.routeSegments.findIndex((s) => s.level === f.level); return idx < 0 ? 0 : lengths[idx] })()} totalLen={total} isTop={f.level === model.floors.length} />
      ))}
      <Entrance model={model} />
    </group>
  )
}
const polyLength = (pts: [number, number][]) => pts.reduce((a, pt, i) => (i ? a + Math.hypot(pt[0] - pts[i - 1][0], pt[1] - pts[i - 1][1]) : 0), 0)

function Entrance({ model }: { model: LaidOutModel }) {
  const lobby = model.roomById(model.spec.entranceRoomId)
  if (!lobby) return null
  const z = model.spec.footprint.d / 2
  return (
    <group>
      <EntranceCanopy position={[lobby.doorX, 0, z]} />
      {model.rooms.filter((r) => r.exteriorDoor && r.level === 1 && r.side === 'N').map((r) => <ErEntrance key={r.id} model={model} x={r.cx} />)}
      <Html position={[lobby.doorX, 4.5, z + 2.6]} center distanceFactor={14} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-full bg-teal-deep px-4 py-1.5 font-display text-sm font-extrabold tracking-[0.2em] text-white shadow-lg">HEXA · PINTU UTAMA</div>
      </Html>
    </group>
  )
}

interface FloorProps extends BuildingProps {
  floor: LaidOutFloor
  isTop: boolean
  seg?: { s: Segment; i: number }
  segOffset: number
  segLen: number
  totalLen: number
}

function Floor({ floor, model, explodeRef, isolatedFloor, isolationMode, transparentWalls, selectedRoomId, hoveredRoomId, showRoute, showHotspots, interactive, onSelectRoom, onHoverRoom, isTop, seg, segOffset, segLen, totalLen }: FloorProps) {
  const spec = model.spec
  const { w, d } = spec.footprint
  const H = spec.floorHeight
  const mats = useMemo(makeMats, [])
  const group = useRef<THREE.Group>(null)
  const opacity = useRef(1)
  const wallF = useRef(1)
  const facadeF = useRef(1)
  const list = useRef<THREE.Material[]>([])

  useLayoutEffect(() => {
    const set = new Set<THREE.Material>()
    // hanya material bangunan (dibuat lewat mk, punya userData.base); sorotan ruangan & garis rute diatur sendiri
    group.current?.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m) && 'base' in m.userData) set.add(m) })
    list.current = [...set]
  })
  useEffect(() => () => { Object.values(mats).forEach((m) => m.dispose()) }, [mats])

  useFrame((_, dt) => {
    const g = group.current; if (!g) return
    const ex = explodeRef.current
    g.position.y = (floor.level - 1) * H * (1 + ex * 1.05)
    const dim = isolatedFloor && isolatedFloor !== floor.id
    const tgt = dim ? (isolationMode === 'hide' ? 0 : 0.09) : 1
    const k = 1 - Math.exp(-dt * 9)
    opacity.current += (tgt - opacity.current) * k
    wallF.current += ((transparentWalls ? 0.16 : 1) - wallF.current) * k
    const ft = transparentWalls || isolatedFloor ? 0.12 : 1 - Math.min(1, ex * 2.5) * 0.85
    facadeF.current += (ft - facadeF.current) * k
    g.visible = opacity.current > 0.012
    const o = opacity.current
    for (const m of list.current) {
      const mm = m as THREE.MeshStandardMaterial
      const base = (mm.userData.base as number) ?? 1
      const tag = mm.userData.tag as Tag
      const f = tag === 'wall' ? wallF.current : tag === 'facade' ? facadeF.current : 1
      const v = o * base * f
      mm.opacity = v
      const tr = v < 0.995
      if (mm.transparent !== tr) { mm.transparent = tr; mm.needsUpdate = true }
      mm.depthWrite = !tr || v > 0.6
    }
  })

  const interactiveFloor = !isolatedFloor || isolatedFloor === floor.id
  const hotspotsOn = showHotspots && interactiveFloor
  const Hw = H - 0.4
  const t = 0.12

  // inti vertikal: kedalaman blok lift & tinggi anak tangga
  const liftD = d / 2 - 0.2 - spec.corridorWidth / 2
  const st = stairGeom(model)
  const riser = Hw / st.steps

  // titik rute
  const routePts = useMemo(() => seg?.s.points.map(([x, z]) => new THREE.Vector3(x, 0.08, z)) ?? [], [seg])

  return (
    <group ref={group} name={`floor-${floor.level}`}>
      {/* slab dengan overhang tropis */}
      <B p={[0, -0.14, 0]} s={[w + 0.7, 0.28, d + 0.7]} m={mats.slab} />
      <B p={[0, -0.28, 0]} s={[w + 0.3, 0.06, d + 0.3]} m={mats.dark} />
      <B p={[-(spec.coreWidth) / 2 + 0.0, 0.012, 0]} s={[w - spec.coreWidth, 0.02, spec.corridorWidth]} m={mats.corridor} />

      {/* inti vertikal: lift di utara, lobi lift terbuka di tengah, tangga di selatan */}
      <group position={[model.coreX, 0, 0]}>
        <B p={[0, Hw / 2, -(spec.corridorWidth / 2 + liftD / 2)]} s={[spec.coreWidth - 0.2, Hw, liftD]} m={mats.core} />
        <B p={[0, 1.1, -spec.corridorWidth / 2 - 0.01]} s={[1.6, 2.2, 0.05]} m={mats.steel} />
        <B p={[0, 0.013, 0]} s={[spec.coreWidth - 0.2, 0.02, spec.corridorWidth]} m={mats.corridor} />
        {/* tangga naik ke arah koridor (utara): ujung atasnya bertemu koridor lantai berikutnya; lajur barat terbuka sebagai jalan */}
        {Array.from({ length: st.steps }).map((_, i) => <B key={i} p={[st.flightX - model.coreX, ((i + 1) * riser) / 2, st.z1 - i * st.run - st.run / 2]} s={[st.flightW, (i + 1) * riser, st.run]} m={mats.white} />)}
        {/* pagar rendah di sisi barat tangga agar rute & anak tangga tetap terlihat */}
        <B p={[st.flightX - model.coreX - st.flightW / 2 - 0.03, 0.55, (st.z0 + st.z1) / 2]} s={[0.05, 1.1, st.z1 - st.z0]} m={mats.wall} />
      </group>

      {/* ruangan */}
      {floor.rooms.map((r) => (
        <Room key={r.id} room={r} mats={mats} Hw={Hw} t={t} corridor={spec.corridorWidth}
          selected={selectedRoomId === r.id} hovered={hoveredRoomId === r.id} dimmed={!!selectedRoomId && selectedRoomId !== r.id}
          interactive={interactive}
          canHit={() => interactiveFloor}
          onSelect={onSelectRoom} onHover={onHoverRoom} showHotspot={hotspotsOn} />
      ))}

      {/* fasad: kaca + sirip kayu vertikal */}
      <Facade w={w} d={d} Hw={Hw} mats={mats} entranceX={floor.level === 1 ? model.roomById(spec.entranceRoomId)?.doorX ?? 0 : null} backDoorX={floor.level === 1 ? floor.rooms.find((r) => r.exteriorDoor && r.side === 'N')?.cx ?? null : null} />

      {/* rute ilustratif */}
      {showRoute && seg && routePts.length > 1 && <RouteLayer pts={routePts} offset={segOffset} len={segLen} total={totalLen} />}

      {/* atap pada lantai teratas — berlubang di atas Healing Garden */}
      {isTop && <Roof w={w} d={d} H={H} model={model} mats={mats} />}

      {/* label lantai */}
      <Html position={[-w / 2 - 1.4, 0.4, d / 2 + 0.6]} zIndexRange={[5, 0]} style={{ pointerEvents: 'none', opacity: interactiveFloor ? 1 : isolationMode === 'hide' ? 0 : 0.3 }}>
        <div className="whitespace-nowrap rounded-full border border-white/60 bg-white/80 px-3 py-1 font-display text-[11px] font-bold text-teal-deep shadow backdrop-blur">{floor.name} · {floor.tagline}</div>
      </Html>
    </group>
  )
}

function Facade({ w, d, Hw, mats, entranceX, backDoorX = null }: { w: number; d: number; Hw: number; mats: ReturnType<typeof makeMats>; entranceX: number | null; backDoorX?: number | null }) {
  const fins = useRef<THREE.InstancedMesh>(null)
  const n = Math.floor(w / 1.0)
  useLayoutEffect(() => {
    const im = fins.current; if (!im) return
    const o = new THREE.Object3D()
    let i = 0
    for (const side of [-1, 1]) for (let k = 0; k <= n; k++) {
      const x = -w / 2 + (k * w) / n
      const gap = (side === 1 && entranceX !== null && Math.abs(x - entranceX) < 3.1) || (side === -1 && backDoorX !== null && Math.abs(x - backDoorX) < 2.4)
      if (gap) { o.scale.set(0, 0, 0) } else o.scale.set(0.1, Hw, 0.36)
      o.position.set(x, Hw / 2, side * (d / 2 + 0.2))
      o.updateMatrix(); im.setMatrixAt(i++, o.matrix)
    }
    im.instanceMatrix.needsUpdate = true
  }, [w, d, Hw, n, entranceX, backDoorX])
  return (
    <group>
      <mesh geometry={box} material={mats.glass} position={[0, Hw / 2, d / 2 + 0.02]} scale={[w, Hw, 0.04]} />
      <mesh geometry={box} material={mats.glass} position={[0, Hw / 2, -d / 2 - 0.02]} scale={[w, Hw, 0.04]} />
      <mesh geometry={box} material={mats.glass} position={[w / 2 + 0.02, Hw / 2, 0]} scale={[0.04, Hw, d]} />
      <mesh geometry={box} material={mats.glass} position={[-w / 2 - 0.02, Hw / 2, 0]} scale={[0.04, Hw, d]} />
      <instancedMesh ref={fins} args={[box, mats.fin, (n + 1) * 2]} frustumCulled={false} />
    </group>
  )
}

function Roof({ w, d, H, model, mats }: { w: number; d: number; H: number; model: LaidOutModel; mats: ReturnType<typeof makeMats> }) {
  const geo = useMemo(() => {
    const ow = w + 2.6, od = d + 2.6
    const s = new THREE.Shape()
    s.moveTo(-ow / 2, -od / 2); s.lineTo(ow / 2, -od / 2); s.lineTo(ow / 2, od / 2); s.lineTo(-ow / 2, od / 2); s.closePath()
    const gardens = model.rooms.filter((r) => r.furniture === 'garden' && r.level === model.floors.length)
    for (const g of gardens) {
      const h = new THREE.Path()
      const x0 = g.cx - g.w / 2 + 0.4, x1 = g.cx + g.w / 2 - 0.4, y0 = -(g.cz + g.d / 2) + 0.4, y1 = -(g.cz - g.d / 2) - 0.4
      h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.closePath(); s.holes.push(h)
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false })
    g.rotateX(-Math.PI / 2)
    return g
  }, [w, d, model])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <group position={[0, H - 0.4, 0]}>
      <mesh geometry={geo} material={mats.slab} position={[0, 0, 0]} />
      <B p={[0, 0.3, -d / 2 - 1.1]} s={[w + 2.6, 0.18, 0.1]} m={mats.teal} />
    </group>
  )
}

/** Potongan dinding di antara celah-celah pintu (pusat pintu dalam koordinat lokal x). */
function doorWalls(w: number, centers: number[], doorW: number): [number, number][] {
  const out: [number, number][] = []
  let cur = -w / 2 + 0.02
  for (const c of centers) { if (c - doorW / 2 > cur) out.push([cur, c - doorW / 2]); cur = c + doorW / 2 }
  if (w / 2 - 0.02 > cur) out.push([cur, w / 2 - 0.02])
  return out
}
/** Dinding berpintu sepanjang x pada z lokal tertentu, lengkap dengan ambang atas pintu. */
function DoorWall({ w, z, centers, doorW, Hw, t, m }: { w: number; z: number; centers: number[]; doorW: number; Hw: number; t: number; m: THREE.Material }) {
  return <>
    {doorWalls(w, centers, doorW).map(([x0, x1], i) => <B key={`w${i}`} p={[(x0 + x1) / 2, Hw / 2, z]} s={[x1 - x0, Hw, t]} m={m} />)}
    {centers.map((x, i) => <B key={`h${i}`} p={[x, Hw - 0.3, z]} s={[doorW, 0.6, t]} m={m} />)}
  </>
}

/** Jendela (aksen kaca) dengan gordyn dua sisi dan relnya, di sisi dalam dinding fasad. */
function WindowCurtain({ x, winW, z, inward, Hw, t, mats }: { x: number; winW: number; z: number; inward: number; Hw: number; t: number; mats: ReturnType<typeof makeMats> }) {
  const pw = Math.min(0.7, Math.max(0.35, winW * 0.24)) // lebar satu panel gordyn
  const cz = z + inward * (t / 2 + 0.07)
  const h = Hw - 0.55
  return <>
    <B p={[x, Hw * 0.55, z]} s={[winW, 0.9, 0.04]} m={mats.glass} />
    <B p={[x, Hw - 0.22, cz]} s={[winW + pw * 2, 0.04, 0.04]} m={mats.steel} />
    {[-1, 1].map((sd) => (
      <group key={sd} position={[x + sd * (winW / 2 + pw / 2 - 0.12), 0, cz]}>
        {/* lipatan gordyn: tiga bilah berselang maju-mundur */}
        {[-1, 0, 1].map((k) => <B key={k} p={[k * (pw / 3), 0.32 + h / 2, (k === 0 ? 1 : -1) * inward * 0.025]} s={[pw / 3 + 0.02, h, 0.035]} m={mats.curtain} />)}
      </group>
    ))}
  </>
}

interface RoomProps {
  room: LaidOutRoom; mats: ReturnType<typeof makeMats>; Hw: number; t: number; corridor: number
  selected: boolean; hovered: boolean; dimmed: boolean; interactive: boolean; showHotspot: boolean
  canHit: () => boolean
  onSelect: (r: LaidOutRoom) => void; onHover: (id: string | null) => void
}
function Room({ room, mats, Hw, t, selected, hovered, dimmed, interactive, canHit, onSelect, onHover, showHotspot }: RoomProps) {
  const tile = useMemo(() => mk(categoryMeta[room.category].color, { roughness: 0.9, emissive: '#000000' }), [room.category])
  const glow = useRef<THREE.Mesh>(null)
  const garden = room.furniture === 'garden'
  useEffect(() => () => tile.dispose(), [tile])
  useFrame((_, dt) => {
    const e = tile.emissive
    const target = selected ? 0.55 : hovered ? 0.25 : 0
    const k = 1 - Math.exp(-dt * 10)
    const cur = (tile.userData.em as number) ?? 0
    const next = cur + (target - cur) * k
    tile.userData.em = next
    e.set('#0fb2b6').multiplyScalar(next)
    if (glow.current) { const m = glow.current.material as THREE.MeshBasicMaterial; m.opacity = (selected ? 0.22 + Math.sin(performance.now() / 380) * 0.06 : 0) * (m.userData.f ?? 1); glow.current.visible = selected }
  })
  const w = room.w, d = room.d
  const doorSide = room.side === 'N' ? 1 : -1 // arah pintu (menuju koridor) pada sumbu z lokal
  const units = Math.max(1, room.units ?? 1)
  const U = units > 1 ? unitGeom(room) : null
  const doorW = 1.3
  const open = new Set(room.openSides ?? [])
  const handlers = interactive ? {
    onClick: (e: { stopPropagation: () => void }) => { if (!canHit()) return; e.stopPropagation(); onSelect(room) },
    onPointerOver: (e: { stopPropagation: () => void }) => { if (!canHit()) return; e.stopPropagation(); onHover(room.id); document.body.style.cursor = 'pointer' },
    onPointerOut: () => { onHover(null); document.body.style.cursor = '' },
  } : {}
  return (
    <group position={[room.cx, 0, room.cz]} {...handlers}>
      <mesh geometry={box} material={tile} position={[0, 0.03, 0]} scale={[w - 0.04, 0.06, d - 0.04]} />
      {!garden && (
        <>
          {/* dinding belakang (berpintu luar bila perlu) & samping */}
          {room.exteriorDoor ? <>
            <B p={[-(w / 4 + 0.9), Hw / 2, -doorSide * (d / 2 - t / 2)]} s={[w / 2 - 1.8 + 0.04, Hw, t]} m={mats.wall} />
            <B p={[w / 4 + 0.9, Hw / 2, -doorSide * (d / 2 - t / 2)]} s={[w / 2 - 1.8 + 0.04, Hw, t]} m={mats.wall} />
            <B p={[0, Hw - 0.25, -doorSide * (d / 2 - t / 2)]} s={[3.6, 0.5, t]} m={mats.wall} />
          </> : <B p={[0, Hw / 2, -doorSide * (d / 2 - t / 2)]} s={[w - 0.04, Hw, t]} m={mats.wall} />}
          {!open.has('W') && <B p={[-(w / 2 - t / 2), Hw / 2, 0]} s={[t, Hw, d - 0.04]} m={mats.wall} />}
          {!open.has('E') && <B p={[w / 2 - t / 2, Hw / 2, 0]} s={[t, Hw, d - 0.04]} m={mats.wall} />}
          {/* dinding koridor utama: satu pintu (ruangan bersekat: pintu menuju koridor dalam); ruang terbuka tanpa dinding */}
          {!open.has('corridor') && <DoorWall w={w} z={doorSide * (d / 2 - t / 2)} centers={[room.doorX - room.cx]} doorW={doorW} Hw={Hw} t={t} m={mats.wall} />}
          {U && <>
            {/* dinding depan bilik menghadap koridor dalam, satu pintu per bilik */}
            <DoorWall w={w} z={doorSide * (d / 2 - U.sub)} centers={Array.from({ length: units }, (_, k) => U.unitDoorX(k) - room.cx)} doorW={UNIT_DOOR_W} Hw={Hw} t={0.1} m={mats.wall} />
            {/* sekat antar bilik (hanya sedalam bilik) */}
            {Array.from({ length: units - 1 }).map((_, k) => <B key={`pt${k}`} p={[-w / 2 + (k + 1) * U.uw, Hw / 2, -doorSide * (U.sub / 2)]} s={[0.08, Hw, U.ud - 0.04]} m={mats.wall} />)}
          </>}
          {/* jendela: aksen kaca pada dinding belakang, satu per bilik */}
          {!room.exteriorDoor && Array.from({ length: units }).map((_, k) => <WindowCurtain key={`wn${k}`} x={-w / 2 + ((k + 0.5) * w) / units} winW={Math.min((w / units) * 0.55, 4)} z={-doorSide * (d / 2 - t / 2 - 0.02)} inward={doorSide} Hw={Hw} t={t} mats={mats} />)}
        </>
      )}
      {garden && <>
        <B p={[0, 0.3, doorSide * (d / 2 - 0.1)]} s={[w - 0.04, 0.6, 0.12]} m={mats.wood} />
        <B p={[0, 0.3, -doorSide * (d / 2 - 0.1)]} s={[w - 0.04, 0.6, 0.12]} m={mats.wood} />
      </>}
      <Furniture room={room} m={mats} />
      {/* volume highlight */}
      <mesh ref={glow} geometry={box} position={[0, Hw / 2, 0]} scale={[w - 0.1, Hw, d - 0.1]} visible={false} renderOrder={3}>
        <meshBasicMaterial color="#19d3d6" transparent opacity={0} depthWrite={false} />
      </mesh>
      {dimmed && null}
      {showHotspot && (
        <HotspotMarker hotspot={{ id: room.id, label: room.name, title: room.name, description: room.description, position: [0, Hw + 0.35, 0] }} active={selected} onSelect={() => { onSelect(room) }} />
      )}
    </group>
  )
}

/** Garis rute putus-putus beranimasi + marker yang bergerak sepanjang jalur. */
function RouteLayer({ pts, offset, len, total }: { pts: THREE.Vector3[]; offset: number; len: number; total: number }) {
  const marker = useRef<THREE.Mesh>(null)
  const lineRef = useRef<{ material: { dashOffset: number } } | null>(null)
  const cum = useMemo(() => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + pts[i].distanceTo(pts[i - 1])); return c }, [pts])
  useFrame(({ clock }) => {
    const speed = 5
    const cycle = total / speed + 1.2
    const tt = (clock.elapsedTime % cycle) * speed
    const local = tt - offset
    const m = marker.current
    if (m) {
      const active = local >= 0 && local <= len
      m.visible = active
      if (active) {
        let i = 1
        while (i < cum.length - 1 && cum[i] < local) i++
        const f = (local - cum[i - 1]) / Math.max(0.0001, cum[i] - cum[i - 1])
        m.position.lerpVectors(pts[i - 1], pts[i], Math.min(1, Math.max(0, f))); m.position.y = 0.55
      }
    }
    if (lineRef.current) lineRef.current.material.dashOffset = -clock.elapsedTime * 0.8
  })
  return (
    <group renderOrder={10}>
      {/* jalur di lantai, tertutup dinding & perabot sebagaimana mestinya */}
      <Line ref={lineRef as never} points={pts} color="#0fb2b6" lineWidth={3.2} dashed dashSize={0.45} gapSize={0.3} />
      <mesh position={pts[pts.length - 1]} renderOrder={11}><sphereGeometry args={[0.22, 16, 12]} /><meshBasicMaterial color="#e06a5f" /></mesh>
      <mesh ref={marker} renderOrder={12}><sphereGeometry args={[0.3, 20, 16]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </group>
  )
}

/** Dekorasi tanah: taman, pohon, jalur masuk. */
export function Grounds({ model, discs = true }: { model: LaidOutModel; discs?: boolean }) {
  const { w, d } = model.spec.footprint
  const lobby = model.roomById(model.spec.entranceRoomId)
  const ex = lobby?.doorX ?? 0
  const m = useMemo(() => {
    const leafy = (c: string) => { const x = mk(c, { roughness: 0.9 }); x.flatShading = true; return x }
    return {
      wood: mk('#7a5a43', { roughness: 0.95 }), bark: mk('#a48a68', { roughness: 0.95 }),
      leaf: leafy('#3f7a5e'), green: leafy('#5f9a72'), light: leafy('#8fbf86'),
      pine: leafy('#2f6a55'), pine2: leafy('#4a8566'),
      palm: leafy('#4f9165'), palm2: leafy('#79b07a'),
      shrub: leafy('#4c8a63'), shrub2: leafy('#7bb37f'),
    }
  }, [])
  const items = useMemo(() => {
    const R = ringRoad(model)
    const cz = (R.zFront + R.zBack) / 2
    const trees: { p: [number, number, number]; s: number; kind: 'tree' | 'pine' }[] = []
    // cincin pepohonan di luar jalan lingkar (bentuk squircle mengikuti jalan)
    const n = 34
    const rx = R.x + R.width / 2 + 3.2, rz = (R.zFront - R.zBack) / 2 + R.width / 2 + 3.2
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + 0.15
      const c = Math.cos(ang), sn = Math.sin(ang)
      const jitter = ((i * 37) % 7) * 0.45
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.45) * (rx + jitter)
      const z = cz + Math.sign(sn) * Math.pow(Math.abs(sn), 0.45) * (rz + ((i * 53) % 5) * 0.5)
      if (z > R.zFront && Math.abs(Math.abs(x) - R.spurX) < R.spurW / 2 + R.spurFillet + 1) continue // jalur masuk/keluar tetap lapang
      trees.push({ p: [x, 0, z], s: 1.05 + ((i * 17) % 5) * 0.22, kind: i % 5 === 0 ? 'pine' : 'tree' })
    }
    // pohon peneduh di sisi barat & timur gedung (di antara gedung dan jalan)
    for (const sx of [-1, 1]) for (const z of [-4, 3]) trees.push({ p: [sx * (w / 2 + 1.6), 0, z], s: 0.85, kind: 'tree' })
    // palem mengapit pelataran pintu utama
    const palms: { p: [number, number, number]; s: number }[] = []
    for (const side of [-1, 1]) for (const k of [0, 1]) palms.push({ p: [ex + side * (6.3 + (k % 2) * 0.6), 0, d / 2 + 2.8 + k * 3.2], s: 1.25 + ((k + (side > 0 ? 1 : 0)) % 2) * 0.25 })
    // semak di kaki fasad depan (kecuali pelataran pintu) & sisi barat
    const shrubs: [number, number, number][] = []
    for (let x = -w / 2 + 1; x <= w / 2 - 1; x += 1.6) if (Math.abs(x - ex) > 5.4) shrubs.push([x, 0, d / 2 + 0.8])
    for (let z = -d / 2 + 1.2; z <= d / 2 - 1.2; z += 1.8) shrubs.push([-w / 2 - 0.8, 0, z])
    // semak di kaki fasad belakang, kecuali di depan pintu IGD
    const er = model.rooms.find((r) => r.exteriorDoor && r.side === 'N')
    for (let x = -w / 2 + 1; x <= w / 2 - 1; x += 1.8) if (!er || Math.abs(x - er.cx) > 5.2) shrubs.push([x, 0, -d / 2 - 0.8])
    return { trees, palms, shrubs }
  }, [w, d, ex, model])
  const Y = -0.33
  return (
    <group>
      {discs && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.34, 0]}><circleGeometry args={[Math.max(w, d) * 1.25, 64]} /><meshStandardMaterial color="#d9e8dd" roughness={1} /></mesh>}
      {discs && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.33, 0]}><circleGeometry args={[Math.max(w, d) * 0.78, 64]} /><meshStandardMaterial color="#e6efe6" roughness={1} /></mesh>}
      <RingRoad model={model} erX={model.rooms.find((r) => r.exteriorDoor && r.side === 'N' && r.level === 1)?.cx ?? null} />
      {items.trees.map((t, i) => t.kind === 'pine'
        ? <Pine key={`t${i}`} p={[t.p[0], Y, t.p[2]]} s={t.s} m={{ wood: m.wood, leaf: m.pine, green: m.pine2 }} shadow />
        : <Tree key={`t${i}`} p={[t.p[0], Y, t.p[2]]} s={t.s} m={m} shadow />)}
      {items.palms.map((t, i) => <Palm key={`p${i}`} p={[t.p[0], Y, t.p[2]]} s={t.s} m={{ wood: m.wood, bark: m.bark, leaf: m.palm, green: m.palm2 }} shadow />)}
      {items.shrubs.map((p, i) => <Shrub key={`s${i}`} p={[p[0], Y, p[2]]} s={1.1} m={{ wood: m.wood, leaf: m.shrub, green: m.shrub2 }} />)}
    </group>
  )
}
