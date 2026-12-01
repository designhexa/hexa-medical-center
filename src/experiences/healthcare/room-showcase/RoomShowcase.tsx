import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Check, Users, Maximize, Phone } from 'lucide-react'
import { roomTiers, roomHotspots } from '@/data/rooms'
import { rupiah } from '@/utils/format'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { ViewportSkeleton } from '@/components/shared/Skeleton'
import { ArtPlaceholder } from '@/components/shared/ArtPlaceholder'
import { HotspotPanel, type Hotspot } from '@/engine/hotspot'
import { useReducedMotion } from '@/engine/motion'
import { LinkButton } from '@/components/ui/button'
import { Disclaimer } from '@/components/shared/Section'
import { supportsWebGL } from '@/utils/webgl'
import { cn } from '@/utils/cn'

const RoomScene = lazy(() => import('./RoomScene'))

export function RoomShowcase() {
  const [id, setId] = useState('standard')
  const [active, setActive] = useState<string | null>(null)
  const reduced = useReducedMotion()
  const [webgl] = useState(() => supportsWebGL())
  const tier = roomTiers.find((t) => t.id === id)!
  useEffect(() => setActive(null), [id])
  // hotspot yang relevan dengan kelas kamar
  const hotspots: Hotspot[] = useMemo(() => roomHotspots.filter((h) => (h.id !== 'sofa' || tier.hasSofa) && (h.id !== 'tv' || tier.hasTv)).map((h) => ({ ...h, position: h.position.map((v, i) => i === 0 ? v * (tier.dims.w / 6) : i === 2 ? v * (tier.dims.d / 4.8) : v) as [number, number, number] })), [tier])
  const act = hotspots.find((h) => h.id === active) ?? null
  return (
    <div className="space-y-10">
      <div role="tablist" aria-label="Kelas kamar" className="flex flex-wrap gap-2">
        {roomTiers.map((t) => <button key={t.id} role="tab" aria-selected={t.id === id} onClick={() => setId(t.id)} className={cn('rounded-full px-5 py-2.5 font-display text-sm font-semibold transition', t.id === id ? 'bg-teal-deep text-white shadow-[var(--shadow-float)]' : 'bg-white text-teal-deep hover:bg-mint')}>{t.name}</button>)}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative min-h-[420px] overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-b from-[#e3efe9] to-[#f4f4ec] shadow-[var(--shadow-soft)] lg:h-[540px]">
          {webgl ? (
            <ErrorBoundary fallback={<ArtPlaceholder kind="room" className="h-full min-h-[420px]" label="Ilustrasi kamar" />}>
              <Suspense fallback={<ViewportSkeleton label="Memuat ruang 3D…" />}><RoomScene tier={tier} hotspots={hotspots} active={active} onSelect={(h) => setActive(h.id)} reduced={reduced} /></Suspense>
            </ErrorBoundary>
          ) : <ArtPlaceholder kind="room" file="room-standard.jpg" className="h-full min-h-[420px]" label="Ilustrasi kamar" />}
          <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/80 px-3 py-1 text-[11px] text-ink/60 backdrop-blur">Model ruangan 3D prosedural · seret untuk melihat ke segala sisi</p>
        </div>
        <div className="flex flex-col gap-4">
          <div className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)]">
            <p className="eyebrow">Kelas {tier.name}</p>
            <h2 className="display-md mt-2 text-teal-deep">{tier.tagline}</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-mint/70 p-3"><dt className="flex items-center gap-1.5 text-xs text-ink/60"><Users size={13} aria-hidden /> Kapasitas</dt><dd className="mt-1 font-semibold text-teal-deep">{tier.capacity}</dd></div>
              <div className="rounded-2xl bg-mint/70 p-3"><dt className="flex items-center gap-1.5 text-xs text-ink/60"><Maximize size={13} aria-hidden /> Luas</dt><dd className="mt-1 font-semibold text-teal-deep">{tier.size}</dd></div>
            </dl>
            <p className="mt-4 font-display text-2xl font-bold text-teal-deep">{rupiah(tier.rate)}<span className="text-sm font-medium text-ink/55"> / malam · tarif demonstrasi</span></p>
            <ul className="mt-4 space-y-1.5 text-sm text-ink/75">{tier.amenities.map((a) => <li key={a} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-teal" aria-hidden />{a}</li>)}</ul>
            <LinkButton to="/contact" variant="dark" className="mt-5 w-full"><Phone size={16} /> Hubungi rumah sakit</LinkButton>
          </div>
          {act ? <HotspotPanel hotspot={act} onClose={() => setActive(null)} /> : (
            <div className="rounded-2xl border border-teal/10 bg-white p-4 text-sm text-ink/65"><p className="mb-2 font-display font-bold text-teal-deep">Hotspot interaktif</p><div className="flex flex-wrap gap-1.5">{hotspots.map((h) => <button key={h.id} onClick={() => setActive(h.id)} className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-teal-deep hover:bg-sage">{h.label}</button>)}</div></div>
          )}
        </div>
      </div>

      <section aria-labelledby="cmp" className="overflow-x-auto rounded-[var(--radius-card)] bg-white p-2 shadow-[var(--shadow-soft)] sm:p-4">
        <h2 id="cmp" className="display-md px-3 pb-3 pt-3 text-teal-deep">Perbandingan fasilitas</h2>
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="border-b border-teal/10 font-display text-xs uppercase tracking-wider text-ink/55"><th className="p-3">Fasilitas</th>{roomTiers.map((t) => <th key={t.id} className="p-3 text-teal-deep">{t.name}</th>)}</tr></thead>
          <tbody className="divide-y divide-teal/5">
            {[['Luas', (t: typeof tier) => t.size], ['Kapasitas', (t: typeof tier) => t.capacity], ['Tarif demo / malam', (t: typeof tier) => rupiah(t.rate)]].map(([label, f]) => <tr key={label as string}><th scope="row" className="p-3 font-medium">{label as string}</th>{roomTiers.map((t) => <td key={t.id} className="p-3">{(f as (t: typeof tier) => string)(t)}</td>)}</tr>)}
            {['Sofa pendamping', 'Pantry', 'Ruang tamu terpisah'].map((feat) => {
              const has = (t: typeof tier) => feat === 'Sofa pendamping' ? t.hasSofa : feat === 'Pantry' ? t.hasPantry : t.hasLiving
              return <tr key={feat}><th scope="row" className="p-3 font-medium">{feat}</th>{roomTiers.map((t) => <td key={t.id} className="p-3">{has(t) ? <Check size={18} className="text-teal" aria-label="Tersedia" /> : <span className="text-ink/30" aria-label="Tidak tersedia">—</span>}</td>)}</tr>
            })}
          </tbody>
        </table>
      </section>
      <Disclaimer>Tarif, kapasitas, dan fasilitas pada halaman ini adalah data demonstrasi dan tidak menggambarkan ketersediaan kamar yang sebenarnya.</Disclaimer>
    </div>
  )
}
