import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SearchX, X } from 'lucide-react'
import { doctors, specialties } from '@/data/doctors'
import { DAYS, dayName } from '@/utils/format'
import { DoctorCard } from './DoctorCard'
import { cn } from '@/utils/cn'
import { Disclaimer } from '@/components/shared/Section'

const chip = (on: boolean) => cn('rounded-full px-4 py-2 text-sm font-semibold transition', on ? 'bg-teal-deep text-white' : 'bg-white text-teal-deep hover:bg-mint border border-teal/10')

export function DoctorFinder() {
  const [p, setP] = useSearchParams()
  const q = p.get('q') ?? '', spec = p.get('spec') ?? '', day = p.get('day') ?? '', today = p.get('today') === '1'
  const todayName = dayName(new Date())
  const set = (k: string, v: string) => { const n = new URLSearchParams(p); v ? n.set(k, v) : n.delete(k); setP(n, { replace: true }) }
  const list = useMemo(() => {
    const k = q.trim().toLowerCase()
    return doctors.where((d) => (!k || `${d.name} ${d.specialty} ${d.services.join(' ')}`.toLowerCase().includes(k)) && (!spec || d.specialtyId === spec) && (!day || d.days.includes(day)) && (!today || d.days.includes(todayName)))
  }, [q, spec, day, today, todayName])
  const active = !!(q || spec || day || today)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', down); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key) }
  }, [open])
  const specName = specialties.find((x) => x.id === spec)?.name
  const chips = [specName, day, today ? 'Praktik hari ini' : ''].filter(Boolean) as string[]
  return (
    <div>
      <div ref={box} className="sticky top-[72px] z-30 -mx-1">
      <div className="rounded-[var(--radius-card)] glass-nav p-3 shadow-[var(--shadow-float)]">
        <label className="relative block"><span className="sr-only">Cari nama dokter atau layanan</span><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" aria-hidden />
          <input type="search" value={q} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} aria-expanded={open} aria-controls="doctor-filters" onChange={(e) => set('q', e.target.value)} placeholder="Cari nama dokter, spesialisasi, atau layanan…" className="h-12 w-full rounded-full bg-white pl-11 pr-4 outline-none ring-1 ring-teal/10 placeholder:text-ink/40 focus:ring-2 focus:ring-teal" /></label>
      </div>
      <div id="doctor-filters" hidden={!open} className="absolute inset-x-0 top-full mt-2 space-y-3 rounded-[var(--radius-card)] glass-nav p-4 shadow-[0_24px_60px_-20px_rgba(16,63,67,0.45)] sm:p-5">
          <fieldset><legend className="eyebrow mb-1.5">Spesialisasi</legend><div className="hide-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [&>button]:shrink-0 [&>button]:whitespace-nowrap [&>button]:!px-3.5">
            <button className={chip(!spec)} aria-pressed={!spec} onClick={() => set('spec', '')}>Semua</button>
            {specialties.map((s) => <button key={s.id} className={chip(spec === s.id)} aria-pressed={spec === s.id} onClick={() => set('spec', spec === s.id ? '' : s.id)}>{s.name}</button>)}</div></fieldset>
          <fieldset><legend className="eyebrow mb-1.5">Hari praktik & ketersediaan</legend><div className="hide-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [&>button]:shrink-0 [&>button]:whitespace-nowrap [&>button]:!px-3.5">
            {DAYS.map((d) => <button key={d} className={chip(day === d)} aria-pressed={day === d} onClick={() => set('day', day === d ? '' : d)}>{d.slice(0, 3)}</button>)}
            <button className={chip(today)} aria-pressed={today} onClick={() => set('today', today ? '' : '1')}>Praktik hari ini</button></div></fieldset>
      </div>
      </div>
      <div className="mt-6 flex items-center justify-between" aria-live="polite">
        <div className="flex flex-wrap items-center gap-2"><p className="text-sm text-ink/65"><strong className="text-teal-deep">{list.length}</strong> dokter ditemukan</p>{chips.map((c) => <span key={c} className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-teal-deep">{c}</span>)}</div>
        {active && <button onClick={() => setP({}, { replace: true })} className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal underline"><X size={14} /> Hapus semua filter</button>}
      </div>
      {list.length ? (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map((d) => <li key={d.id}><DoctorCard d={d} today={today ? todayName : undefined} /></li>)}</ul>
      ) : (
        <div className="mt-6 grid place-items-center gap-3 rounded-[var(--radius-card)] bg-white p-14 text-center shadow-[var(--shadow-soft)]"><SearchX size={36} className="text-teal" aria-hidden /><p className="font-display text-xl font-bold text-teal-deep">Tidak ada dokter yang cocok</p><p className="text-ink/60">Coba ubah kata kunci atau longgarkan filter.</p></div>
      )}
      <Disclaimer className="mt-8">Jadwal praktik dapat berubah. Silakan buat janji temu terlebih dahulu untuk memastikan ketersediaan dokter.</Disclaimer>
    </div>
  )
}
