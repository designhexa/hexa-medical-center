import { useEffect, useId, useMemo, useRef } from 'react'
import { animate } from 'framer-motion'
import type { LaidOutModel, LaidOutRoom, Segment } from './types'
import { stairGeom, unitGeom, UNIT_DOOR_W } from './layout'
import { categoryMeta } from '@/data/hospital'
import { useReducedMotion } from '@/engine/motion'

interface Props {
  model: LaidOutModel
  level: number
  selectedRoomId?: string | null
  hoveredRoomId?: string | null
  highlightIds?: string[]
  segment?: Segment
  /** rute petunjuk saja (tanpa titik tujuan & marker bergerak) */
  hint?: boolean
  /** animasikan marker bergerak sepanjang rute (key berubah → ulang) */
  animateKey?: string | number
  onSelectRoom?: (id: string) => void
  onHoverRoom?: (id: string | null) => void
  className?: string
}

/** Denah 2D SVG: alternatif statis yang ringan & aksesibel untuk 3D, juga dipakai Patient Journey. */
export function FloorPlan2D({ model, level, selectedRoomId, hoveredRoomId, highlightIds, segment, hint, animateKey, onSelectRoom, onHoverRoom, className }: Props) {
  const { w, d } = model.spec.footprint
  const cw = model.spec.corridorWidth
  const st = stairGeom(model)
  const pad = 3.2
  const floor = model.floors.find((f) => f.level === level)!
  const reduced = useReducedMotion()
  const pathRef = useRef<SVGPathElement>(null)
  const markerRef = useRef<SVGGElement>(null)
  const maskId = useId().replace(/:/g, '')
  /**
   * Rute dipotong di garis luar ruangan & blok lift: bagian yang berada di DALAM kotak (asal, tujuan, lobi yang dilalui,
   * lift) tidak digambar, sehingga garis hanya menyentuh outline dan tidak membelah teks label.
   */
  const subpaths = useMemo(() => {
    if (!segment) return [] as [number, number][][]
    const eps = 0.04
    // lobi utama tidak dipotong: rute dari pintu masuk terlihat menembus lobi
    // ruangan bersekat: hanya bilik yang memotong; koridor dalam tetap digambar
    const rects: [number, number, number, number][] = floor.rooms.filter((r) => r.id !== model.spec.entranceRoomId).flatMap((r) => {
      if ((r.units ?? 1) < 2) return [[r.cx - r.w / 2 + eps, r.cx + r.w / 2 - eps, r.cz - r.d / 2 + eps, r.cz + r.d / 2 - eps] as [number, number, number, number]]
      const u = unitGeom(r)
      const za = u.frontZ, zb = r.doorZ + u.sign * r.d
      return Array.from({ length: u.n }, (_, k) => [u.unitX0(k) + eps, u.unitX0(k) + u.uw - eps, Math.min(za, zb) + eps, Math.max(za, zb) - eps] as [number, number, number, number])
    })
    // hanya blok lift (utara koridor) yang memotong rute; area tangga tetap digambar agar rute terlihat berawal dari tangga
    rects.push([model.coreX - model.spec.coreWidth / 2 + eps, model.coreX + model.spec.coreWidth / 2 - eps, -d / 2, -cw / 2 - eps])
    const out: [number, number][][] = []
    const P = segment.points
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i]
      const dx = bx - ax, dy = by - ay
      const cuts: [number, number][] = []
      for (const [x0, x1, y0, y1] of rects) {
        let t0 = 0, t1 = 1, ok = true
        for (const [a, dd, lo, hi] of [[ax, dx, x0, x1], [ay, dy, y0, y1]] as const) {
          if (Math.abs(dd) < 1e-9) { if (a <= lo || a >= hi) ok = false } else { const u = (lo - a) / dd, v = (hi - a) / dd; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)) }
        }
        if (ok && t1 > t0) cuts.push([t0, t1])
      }
      cuts.sort((m, n) => m[0] - n[0])
      let cur = 0
      const pieces: [number, number][] = []
      for (const [c0, c1] of cuts) { if (c0 > cur) pieces.push([cur, c0]); cur = Math.max(cur, c1) }
      if (cur < 1) pieces.push([cur, 1])
      for (const [t0, t1] of pieces) {
        if (t1 - t0 < 1e-4) continue
        const s0: [number, number] = [ax + dx * t0, ay + dy * t0], s1: [number, number] = [ax + dx * t1, ay + dy * t1]
        const last = out[out.length - 1]
        const tail = last?.[last.length - 1]
        if (tail && Math.hypot(tail[0] - s0[0], tail[1] - s0[1]) < 1e-3) last.push(s1)
        else out.push([s0, s1])
      }
    }
    return out
  }, [segment, floor, model, d, cw])
  const dStr = useMemo(() => subpaths.map((sp) => 'M' + sp.map((p) => `${p[0]} ${p[1]}`).join(' L')).join(' '), [subpaths])
  const endPt = subpaths.length ? subpaths[subpaths.length - 1][subpaths[subpaths.length - 1].length - 1] : null
  const startPt = subpaths.length ? subpaths[0][0] : null

  useEffect(() => {
    const path = pathRef.current, marker = markerRef.current
    if (!marker || !segment) return
    if (!path || !dStr) { const p0 = segment.points[0]; marker.setAttribute('transform', `translate(${p0[0]} ${p0[1]})`); return }
    const len = path.getTotalLength()
    path.style.strokeDasharray = `${len}`
    const place = (t: number) => { const pt = path.getPointAtLength(len * t); marker.setAttribute('transform', `translate(${pt.x} ${pt.y})`) }
    if (reduced) { path.style.strokeDashoffset = '0'; place(1); return }
    const c = animate(0, 1, { duration: Math.min(3.2, 0.9 + len * 0.09), ease: [0.45, 0, 0.2, 1], onUpdate: (t) => { path.style.strokeDashoffset = `${len * (1 - t)}`; place(t) } })
    return () => c.stop()
  }, [dStr, animateKey, reduced, segment])

  return (
    <svg viewBox={`${-w / 2 - pad} ${-d / 2 - pad} ${w + pad * 2} ${d + pad * 2}`} className={className} role="group" aria-label={`Denah ${floor.name}`}>
      <rect x={-w / 2 - 0.4} y={-d / 2 - 0.4} width={w + 0.8} height={d + 0.8} rx="1.2" fill="#f8f8f2" stroke="#103f43" strokeOpacity=".18" strokeWidth=".12" />
      <rect x={-w / 2} y={-cw / 2} width={w - model.spec.coreWidth} height={cw} fill="#e8f3ef" />
      <g>
        <rect x={model.coreX - model.spec.coreWidth / 2} y={-d / 2} width={model.spec.coreWidth} height={d} fill="#dfeae5" />
        {/* lift di utara koridor */}
        <rect x={model.coreX - model.spec.coreWidth / 2 + 0.1} y={-d / 2 + 0.1} width={model.spec.coreWidth - 0.2} height={d / 2 - cw / 2 - 0.2} fill="#cfdcd6" />
        <text x={model.coreX} y={-cw / 2 - 2.2} textAnchor="middle" fontSize=".52" fontWeight="700" fill="#103f43" opacity=".7">LIFT</text>
        {/* lajur koridor menembus inti */}
        <rect x={model.coreX - model.spec.coreWidth / 2} y={-cw / 2} width={model.spec.coreWidth} height={cw} fill="#e8f3ef" />
        {/* tangga */}
        <g>
          <rect x={st.flightX - st.flightW / 2} y={st.z0} width={st.flightW} height={st.z1 - st.z0} fill="#f8f8f2" stroke="#103f43" strokeOpacity=".35" strokeWidth=".06" />
          {Array.from({ length: st.steps - 1 }).map((_, i) => <line key={i} x1={st.flightX - st.flightW / 2} x2={st.flightX + st.flightW / 2} y1={st.z0 + (i + 1) * st.run} y2={st.z0 + (i + 1) * st.run} stroke="#103f43" strokeOpacity=".3" strokeWidth=".05" />)}
          <text x={model.coreX} y={st.z1 + 1.55} textAnchor="middle" fontSize=".46" fontWeight="700" fill="#103f43" opacity=".7">TANGGA</text>
        </g>
      </g>
      {floor.rooms.map((r) => {
        const sel = selectedRoomId === r.id, hov = hoveredRoomId === r.id, hl = highlightIds?.includes(r.id)
        const fill = categoryMeta[r.category].color
        return (
          <g key={r.id} tabIndex={onSelectRoom ? 0 : undefined} role={onSelectRoom ? 'button' : undefined} aria-label={r.name} aria-pressed={onSelectRoom ? sel : undefined}
            onClick={() => onSelectRoom?.(r.id)} onKeyDown={(e) => { if (onSelectRoom && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelectRoom(r.id) } }}
            onPointerEnter={() => onHoverRoom?.(r.id)} onPointerLeave={() => onHoverRoom?.(null)} style={{ cursor: onSelectRoom ? 'pointer' : 'default', outline: 'none' }}>
            <rect x={r.cx - r.w / 2 + 0.06} y={r.cz - r.d / 2 + 0.06} width={r.w - 0.12} height={r.d - 0.12} rx=".25" fill={fill} fillOpacity={sel ? 1 : hl ? 0.95 : hov ? 0.85 : 0.55} stroke={sel || hl ? '#103f43' : '#ffffff'} strokeWidth={sel || hl ? 0.18 : 0.1} style={{ transition: 'fill-opacity .25s' }} />
            {(r.units ?? 1) > 1 && (() => {
              const u = unitGeom(r)
              const zIn = r.doorZ, zF = u.frontZ, zOut = r.doorZ + u.sign * r.d
              return <g>
                {/* koridor dalam */}
                <rect x={r.cx - r.w / 2 + 0.06} y={Math.min(zIn, zF) + (u.sign > 0 ? 0.06 : 0)} width={r.w - 0.12} height={u.sub - 0.06} fill="#f8f8f2" fillOpacity=".75" />
                <line x1={r.cx - r.w / 2 + 0.06} x2={r.cx + r.w / 2 - 0.06} y1={zF} y2={zF} stroke="#ffffff" strokeWidth=".12" />
                {Array.from({ length: u.n }).map((_, k) => <g key={k}>
                  {k > 0 && <line x1={u.unitX0(k)} x2={u.unitX0(k)} y1={zF} y2={zOut - u.sign * 0.06} stroke="#ffffff" strokeWidth=".12" />}
                  <rect x={u.unitDoorX(k) - UNIT_DOOR_W / 2} y={zF - 0.1} width={UNIT_DOOR_W} height=".2" fill="#f8f8f2" />
                </g>)}
              </g>
            })()}
            {!r.openSides?.includes('corridor') && <rect x={r.doorX - 0.65} y={r.doorZ - 0.1} width="1.3" height=".2" fill="#f8f8f2" />}
            {r.exteriorDoor && <rect x={r.cx - 1.6} y={(r.side === 'N' ? -d / 2 : d / 2) - 0.2} width="3.2" height=".3" fill="#c8333a" />}
            <text x={r.cx} y={labelZ(r) + 0.25} textAnchor="middle" fontSize={r.w < 5 ? '.62' : '.72'} fontWeight="700" fill="#103f43" style={{ pointerEvents: 'none' }}>{wrap(r.name, r.w)[0]}</text>
            {wrap(r.name, r.w)[1] && <text x={r.cx} y={labelZ(r) + 1.0} textAnchor="middle" fontSize={r.w < 5 ? '.62' : '.72'} fontWeight="700" fill="#103f43" style={{ pointerEvents: 'none' }}>{wrap(r.name, r.w)[1]}</text>}
          </g>
        )
      })}
      {level === 1 && floor.rooms.filter((r) => r.exteriorDoor).map((r) => (
        <text key={`ex${r.id}`} x={r.cx + 1.9} y={(r.side === 'N' ? -d / 2 - 1.2 : d / 2 + 1.7)} textAnchor="start" fontSize=".7" fontWeight="800" fill="#c8333a">◀ PINTU IGD · DROP ZONE</text>
      ))}
      {level === 1 && (() => { const l = model.roomById(model.spec.entranceRoomId)!; return (
        <g><rect x={l.doorX - 1.4} y={d / 2 - 0.1} width="2.8" height=".3" fill="#087f83" /><text x={l.doorX + 1.2} y={d / 2 + 1.7} textAnchor="start" fontSize=".7" fontWeight="800" fill="#087f83">◀ PINTU MASUK</text></g>
      ) })()}
      {segment && (
        <g>
          {dStr && (
            <>
              <mask id={`rm${maskId}`} maskUnits="userSpaceOnUse" x={-w / 2 - pad} y={-d / 2 - pad} width={w + pad * 2} height={d + pad * 2}>
                <path ref={pathRef} d={dStr} fill="none" stroke="#fff" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
              </mask>
              <g mask={`url(#rm${maskId})`}>
                <path d={dStr} fill="none" stroke="#fff" strokeWidth=".26" strokeDasharray=".5 .42" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
                <path d={dStr} fill="none" stroke="#087f83" strokeWidth=".15" strokeDasharray=".5 .42" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </>
          )}
          {/* titik awal rute (Lt 2–4: puncak tangga) */}
          {startPt && <circle cx={startPt[0]} cy={startPt[1]} r=".34" fill="#087f83" stroke="#fff" strokeWidth=".1" />}
          {endPt && !hint && <circle cx={endPt[0]} cy={endPt[1]} r=".38" fill="#e06a5f" stroke="#fff" strokeWidth=".1" />}
          <g ref={markerRef} visibility={hint ? 'hidden' : undefined}><circle r=".7" fill="#087f83" opacity=".22" /><circle r=".36" fill="#fff" stroke="#087f83" strokeWidth=".14" /></g>
        </g>
      )}
    </svg>
  )
}
/** Posisi label: ruangan bersekat → di tengah deretan bilik (bukan di koridor dalam). */
const labelZ = (r: LaidOutRoom) => ((r.units ?? 1) > 1 ? unitGeom(r).unitZ : r.cz)
function wrap(name: string, w: number): [string, string?] {
  const max = Math.floor(w * 1.25)
  if (name.length <= max) return [name]
  const parts = name.split(' ')
  let a = parts[0]; let i = 1
  while (i < parts.length && (a + ' ' + parts[i]).length <= max) { a += ' ' + parts[i]; i++ }
  return [a, parts.slice(i).join(' ') || undefined]
}
