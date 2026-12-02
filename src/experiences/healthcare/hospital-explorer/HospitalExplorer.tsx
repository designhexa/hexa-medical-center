import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Box, Layers, Eye, EyeOff, RotateCw, Route, ZoomIn, ZoomOut, Home, Search, Map as MapIcon, Maximize2, Minimize2, ChevronUp } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { hospital, categoryMeta } from '@/data/hospital'
import { useExplorerStore, routeTo, FloorPlan2D } from '@/engine/explorer'
import { LazyExplorerCanvas } from '@/engine/explorer/LazyExplorerCanvas'
import { useReducedMotion } from '@/engine/motion'
import { supportsWebGL } from '@/utils/webgl'
import { cn } from '@/utils/cn'
import { RoomDetail } from './RoomDetail'

const tb = 'grid h-11 w-11 place-items-center rounded-full transition focus-visible:outline-offset-0'

export function HospitalExplorer() {
  const s = useExplorerStore()
  const reduced = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [webgl] = useState(() => supportsWebGL())
  const [sheet, setSheet] = useState(false)
  const [full, setFull] = useState(false)
  const [level2d, setLevel2d] = useState(1)
  const mode = webgl ? s.viewMode : '2d'

  // deep link ?room=
  useEffect(() => {
    const id = params.get('room')
    const r = id ? hospital.roomById(id) : undefined
    if (r) { s.selectRoom(r.id, r.floorId); setLevel2d(r.level); setSheet(true) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => () => { s.resetView() }, [])  // eslint-disable-line react-hooks/exhaustive-deps

  const sel = s.selectedRoomId ? hospital.roomById(s.selectedRoomId) : undefined
  const select = (id: string) => {
    const r = hospital.roomById(id)!
    s.selectRoom(id, r.floorId); setLevel2d(r.level); setSheet(true)
    setParams({ room: id }, { replace: true })
    if (!s.explode && mode === '3d') s.setExplode(0.35)
  }
  const clear = () => { s.selectRoom(null); setSheet(false); setParams({}, { replace: true }) }
  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase()
    return hospital.floors.map((f) => ({ ...f, rooms: f.rooms.filter((r) => !k || r.name.toLowerCase().includes(k) || categoryMeta[r.category].label.toLowerCase().includes(k)) })).filter((f) => f.rooms.length)
  }, [q])
  const segs = useMemo(() => (sel ? routeTo(hospital, sel.id) : []), [sel])
  const plan = segs.find((x) => x.level === level2d)

  return (
    <section aria-label="Hospital Explorer" className={cn('relative grid gap-4 lg:grid-cols-[320px_1fr_360px]', full ? 'fixed inset-0 z-[70] bg-ivory p-3 lg:grid-cols-[300px_1fr_340px]' : '')}>
      {/* SIDEBAR */}
      <aside className="order-2 hidden max-h-[78vh] flex-col overflow-hidden rounded-[var(--radius-card)] border border-teal/10 bg-white shadow-[var(--shadow-soft)] lg:order-1 lg:flex" aria-label="Pemilihan lantai dan ruangan">
        <div className="border-b border-teal/10 p-4">
          <label className="relative block"><span className="sr-only">Cari ruangan</span><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari ruangan…" className="h-10 w-full rounded-full bg-mint/70 pl-9 pr-4 text-sm outline-none placeholder:text-ink/40 focus:ring-2 focus:ring-teal" /></label>
          <div className="mt-3 flex gap-1.5">
            <button onClick={() => { s.isolateFloor(null); clear() }} className={cn('rounded-full px-3 py-1.5 text-xs font-semibold', !s.isolatedFloor ? 'bg-teal-deep text-white' : 'bg-mint text-teal-deep')}>Semua lantai</button>
          </div>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto p-3">
          {[...filtered].reverse().map((f) => (
            <div key={f.id} className="rounded-2xl">
              <button onClick={() => { s.isolateFloor(s.isolatedFloor === f.id ? null : f.id); setLevel2d(f.level); setParams({}, { replace: true }) }} aria-pressed={s.isolatedFloor === f.id}
                className={cn('flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition', s.isolatedFloor === f.id ? 'bg-teal-deep text-white' : 'hover:bg-mint')}>
                <span><span className="block font-display text-sm font-bold">{f.name}</span><span className={cn('text-xs', s.isolatedFloor === f.id ? 'text-white/70' : 'text-ink/55')}>{f.tagline}</span></span>
                <Layers size={16} aria-hidden />
              </button>
              <ul className="mt-1 space-y-0.5 pl-2">
                {f.rooms.map((r) => (
                  <li key={r.id}><button onClick={() => select(r.id)} onPointerEnter={() => s.hoverRoom(r.id)} onPointerLeave={() => s.hoverRoom(null)} aria-pressed={s.selectedRoomId === r.id}
                    className={cn('flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-sm transition', s.selectedRoomId === r.id ? 'bg-mint font-semibold text-teal-deep' : 'text-ink/75 hover:bg-mint/60')}>
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: categoryMeta[r.category].color }} aria-hidden />{r.name}</button></li>
                ))}
              </ul>
            </div>
          ))}
          {!filtered.length && <p className="p-4 text-sm text-ink/60">Tidak ada ruangan yang cocok.</p>}
        </div>
        <div className="border-t border-teal/10 p-4"><p className="mb-2 eyebrow">Legenda</p><ul className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-ink/70">{Object.values(categoryMeta).map((c) => <li key={c.label} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: c.color }} aria-hidden />{c.label}</li>)}</ul></div>
      </aside>

      {/* VIEWPORT */}
      <div className="relative order-1 min-h-[68svh] overflow-hidden rounded-[var(--radius-card)] border border-teal/10 bg-gradient-to-b from-[#e3f0ea] via-[#eef5ee] to-[#f8f8f2] shadow-[var(--shadow-soft)] lg:order-2 lg:h-[78vh]" style={full ? { height: 'calc(100svh - 1.5rem)' } : undefined}>
        {mode === '3d' ? (
          <LazyExplorerCanvas model={hospital} explode={s.explode} isolatedFloor={s.isolatedFloor} isolationMode={s.isolationMode} selectedRoomId={s.selectedRoomId} hoveredRoomId={s.hoveredRoomId}
            transparentWalls={s.transparentWalls} autoRotate={s.autoRotate} showRoute={s.showRoute} resetNonce={s.resetNonce} zoomCmd={s.zoomCmd} reducedMotion={reduced}
            onSelectRoom={(r) => select(r.id)} onHoverRoom={s.hoverRoom}
            fallback={<div className="grid h-full place-items-center p-6 text-center text-sm text-teal-deep">3D tidak dapat dimuat di perangkat ini. <button className="ml-2 underline" onClick={() => s.setViewMode('2d')}>Gunakan tampilan 2D</button></div>} />
        ) : (
          <div className="flex h-full flex-col p-4 pt-16 sm:p-8 sm:pt-16">
            {!webgl && <p role="status" className="mb-3 rounded-xl bg-white/80 p-3 text-sm text-teal-deep">WebGL tidak tersedia — menampilkan denah 2D statis. Semua informasi ruangan tetap dapat diakses.</p>}
            <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih lantai (2D)">
              {hospital.floors.map((f) => <button key={f.id} role="tab" aria-selected={level2d === f.level} onClick={() => setLevel2d(f.level)} className={cn('rounded-full px-4 py-1.5 text-sm font-semibold', level2d === f.level ? 'bg-teal-deep text-white' : 'bg-white text-teal-deep hover:bg-mint')}>{f.name}</button>)}
            </div>
            <div className="grid flex-1 place-items-center"><FloorPlan2D model={hospital} level={level2d} selectedRoomId={s.selectedRoomId} hoveredRoomId={s.hoveredRoomId} segment={plan} animateKey={s.selectedRoomId ?? ''} onSelectRoom={select} onHoverRoom={s.hoverRoom} className="max-h-full w-full" /></div>
          </div>
        )}

        {/* tooltip hover (non-3D hotspots) */}
        {s.hoveredRoomId && <div className="pointer-events-none absolute left-4 top-4 z-10 hidden rounded-full bg-teal-deep px-3 py-1.5 text-xs font-semibold text-white shadow-lg sm:block" role="status">{hospital.roomById(s.hoveredRoomId)?.name}</div>}

        {/* toolbar kamera */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5 rounded-full glass p-1.5 shadow-[var(--shadow-float)]" role="toolbar" aria-label="Kontrol tampilan">
          {webgl && <button onClick={() => s.setViewMode(mode === '3d' ? '2d' : '3d')} className={cn(tb, 'bg-teal-deep text-white')} aria-label={mode === '3d' ? 'Beralih ke denah 2D' : 'Beralih ke 3D'} title={mode === '3d' ? 'Tampilan 2D' : 'Tampilan 3D'}>{mode === '3d' ? <MapIcon size={18} /> : <Box size={18} />}</button>}
          {mode === '3d' && <>
            <button onClick={() => s.toggleExplode()} aria-pressed={s.explode > 0.5} aria-label="Exploded floor view" title="Exploded floor view" className={cn(tb, s.explode > 0.5 ? 'bg-teal text-white' : 'text-teal-deep hover:bg-mint')}><Layers size={18} /></button>
            <button onClick={s.toggleWalls} aria-pressed={s.transparentWalls} aria-label="Dinding transparan" title="Dinding transparan" className={cn(tb, s.transparentWalls ? 'bg-teal text-white' : 'text-teal-deep hover:bg-mint')}>{s.transparentWalls ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            <button onClick={s.toggleAutoRotate} aria-pressed={s.autoRotate} aria-label="Putar otomatis" title="Putar otomatis" className={cn(tb, s.autoRotate ? 'bg-teal text-white' : 'text-teal-deep hover:bg-mint')}><RotateCw size={18} /></button>
            <button onClick={() => s.zoom(1)} aria-label="Perbesar" title="Perbesar" className={cn(tb, 'text-teal-deep hover:bg-mint')}><ZoomIn size={18} /></button>
            <button onClick={() => s.zoom(-1)} aria-label="Perkecil" title="Perkecil" className={cn(tb, 'text-teal-deep hover:bg-mint')}><ZoomOut size={18} /></button>
          </>}
          <button onClick={s.toggleRoute} aria-pressed={s.showRoute} aria-label="Tampilkan rute" title="Rute dari pintu masuk" className={cn(tb, s.showRoute ? 'bg-teal text-white' : 'text-teal-deep hover:bg-mint')}><Route size={18} /></button>
          <button onClick={() => { s.resetView(); setParams({}, { replace: true }); setSheet(false) }} aria-label="Reset kamera dan tampilan" title="Reset" className={cn(tb, 'text-teal-deep hover:bg-mint')}><Home size={18} /></button>
          <button onClick={() => setFull(!full)} aria-label={full ? 'Keluar layar penuh' : 'Layar penuh'} className={cn(tb, 'hidden text-teal-deep hover:bg-mint lg:grid')}>{full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>
        </div>

        {/* daftar ruangan (mobile): chip untuk lantai terpilih */}
        <div className="absolute left-3 right-16 top-3 z-10 lg:hidden" role="group" aria-label="Pilih ruangan">
          <div className="hide-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {(s.isolatedFloor ? hospital.floors.filter((f) => f.id === s.isolatedFloor) : hospital.floors).flatMap((f) => f.rooms).map((r) => (
              <button key={r.id} onClick={() => select(r.id)} aria-pressed={s.selectedRoomId === r.id} className={cn('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-sm', s.selectedRoomId === r.id ? 'bg-teal-deep text-white' : 'glass text-teal-deep')}>
                <span className="h-2 w-2 rounded-full" style={{ background: categoryMeta[r.category].color }} aria-hidden />{r.name}
              </button>
            ))}
          </div>
        </div>

        {/* floating floor selector (utama di mobile) */}
        <div className="absolute bottom-3 left-3 z-10 flex gap-1.5 rounded-full glass p-1.5 shadow-[var(--shadow-float)] lg:hidden" role="group" aria-label="Pilih lantai">
          <button onClick={() => { s.isolateFloor(null); clear() }} aria-pressed={!s.isolatedFloor} className={cn('h-10 rounded-full px-3 text-xs font-bold', !s.isolatedFloor ? 'bg-teal-deep text-white' : 'text-teal-deep')}>Semua</button>
          {hospital.floors.map((f) => <button key={f.id} onClick={() => { s.isolateFloor(f.id); setLevel2d(f.level) }} aria-pressed={s.isolatedFloor === f.id} aria-label={f.name} className={cn('h-10 w-10 rounded-full text-sm font-bold', s.isolatedFloor === f.id ? 'bg-teal-deep text-white' : 'text-teal-deep')}>{f.level}</button>)}
        </div>
        {mode === '3d' && <p className="pointer-events-none absolute bottom-3 right-3 hidden rounded-full bg-white/70 px-3 py-1 text-[11px] text-ink/60 backdrop-blur sm:block">Seret untuk memutar · scroll untuk zoom · klik ruangan</p>}
      </div>

      {/* PANEL DETAIL (desktop) */}
      <aside className="order-3 hidden max-h-[78vh] overflow-y-auto rounded-[var(--radius-card)] border border-teal/10 bg-white p-6 shadow-[var(--shadow-soft)] lg:block" aria-label="Detail fasilitas">
        {sel ? <RoomDetail roomId={sel.id} onClose={clear} /> : (
          <div className="space-y-4 text-sm text-ink/70">
            <p className="eyebrow">Hospital Explorer</p>
            <h2 className="display-md text-teal-deep">Pilih sebuah ruangan</h2>
            <p>Klik ruangan pada model 3D, denah 2D, atau daftar di kiri. Kamera akan bergerak ke lantai terkait, lantai lain menjadi transparan, dan rute ilustratif dari pintu masuk ditampilkan.</p>
            <ul className="space-y-2">
              {['Exploded view memisahkan tiap lantai secara vertikal', 'Dinding transparan memperlihatkan isi ruangan', 'Pilih lantai untuk mengisolasi dari lantai lain'].map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden />{t}</li>)}
            </ul>
            <p className="rounded-xl bg-mint/70 p-3 text-xs">Gedung dan jadwal adalah model fiktif untuk demonstrasi.</p>
          </div>
        )}
      </aside>

      {/* BOTTOM SHEET (mobile) */}
      <AnimatePresence>
        {sel && sheet && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: reduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 z-40 max-h-[62svh] overflow-y-auto rounded-t-[2rem] border-t border-teal/10 bg-white p-5 pb-8 shadow-[0_-20px_50px_-20px_rgba(16,63,67,.4)] lg:hidden" role="dialog" aria-label="Detail ruangan">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-ink/15" aria-hidden />
            <RoomDetail roomId={sel.id} onClose={clear} />
          </motion.div>
        )}
      </AnimatePresence>
      {sel && !sheet && <button onClick={() => setSheet(true)} className="fixed bottom-20 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-teal-deep px-5 py-3 text-sm font-semibold text-white shadow-lg lg:hidden"><ChevronUp size={16} /> {sel.name}</button>}
    </section>
  )
}
