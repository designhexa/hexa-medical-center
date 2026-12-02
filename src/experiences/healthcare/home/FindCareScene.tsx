import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useRef, useState, type MouseEvent } from 'react'
import { ServiceImage } from '@/components/shared/ServiceImage'
import { services } from '@/data/services'
import { Icon } from '@/components/shared/icons'
import { SectionHeading } from '@/components/shared/Section'
import { Reveal } from '@/engine/motion'
import type { Service } from '@/types'
import { cn } from '@/utils/cn'

/** Penempatan bento asimetris (12 kolom) — ukuran sengaja tidak seragam. */
const layout: Record<string, string> = {
  jantung: 'lg:col-span-5 lg:row-span-2',
  'kesehatan-anak': 'lg:col-span-4',
  'kebidanan-kandungan': 'lg:col-span-3',
  'gigi-mulut': 'lg:col-span-3',
  'penyakit-dalam': 'lg:col-span-4',
  orthopedi: 'lg:col-span-3',
  mata: 'lg:col-span-2',
  saraf: 'lg:col-span-3',
  'medical-checkup': 'lg:col-span-4',
}
function Tile({ s, i }: { s: Service; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const move = (e: MouseEvent) => { const r = ref.current!.getBoundingClientRect(); ref.current!.style.setProperty('--mx', `${e.clientX - r.left}px`); ref.current!.style.setProperty('--my', `${e.clientY - r.top}px`) }
  const big = s.slug === 'jantung'
  const [hasImg, setHasImg] = useState(false)
  return (
    <Reveal delay={(i % 3) * 0.07} className={cn('min-h-[220px]', layout[s.slug])}>
      <Link ref={ref} to={`/services/${s.slug}`} onMouseMove={move} className="group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-[var(--radius-card)] p-6 text-white transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1.5" style={{ background: s.tone }}>
        <ServiceImage slug={s.slug} className={cn('absolute inset-0 h-full w-full transition-transform duration-1000 ease-[var(--ease-out-expo)] group-hover:scale-105', !hasImg && 'opacity-0')} onStatus={(st) => setHasImg(st === 'loaded')} />
        {hasImg && <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(to top, ${s.tone}fa 0%, ${s.tone}d9 34%, ${s.tone}80 62%, ${s.tone}30 100%)` }} />}
        {/* visual: lingkaran konsentris + ikon besar */}
        <svg aria-hidden className={cn("pointer-events-none absolute -right-10 -top-10 h-[120%] w-[70%] opacity-25 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-6", hasImg && "hidden")} viewBox="0 0 200 200"><g fill="none" stroke="#b8d5c5" strokeWidth="1.2">{[30, 55, 80, 105].map((r) => <circle key={r} cx="100" cy="100" r={r} />)}</g></svg>
        <Icon name={s.icon} size={big ? 220 : 120} className={cn(hasImg && "hidden", "pointer-events-none absolute -bottom-6 -right-4 text-white/10 transition-all duration-700 group-hover:-translate-y-2 group-hover:text-white/20")} />
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: 'radial-gradient(260px circle at var(--mx) var(--my), rgba(184,213,197,.28), transparent 60%)' }} />
        <div className="relative flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15 backdrop-blur"><Icon name={s.icon} size={22} /></span><span className="grid h-9 w-9 place-items-center rounded-full bg-white/0 transition-all duration-300 group-hover:bg-white group-hover:text-teal-deep"><ArrowUpRight size={18} aria-hidden className="transition-transform group-hover:rotate-12" /></span></div>
        <div className={cn("relative", hasImg && "[text-shadow:0_1px_14px_rgba(4,24,27,.55)]")}>
          <h3 className={cn('font-display font-bold leading-tight', big ? 'text-3xl md:text-4xl' : 'text-xl')}>{s.name}</h3>
          <p className="mt-1.5 max-w-xs text-sm text-white/75">{s.short}</p>
          <ul className="mt-3 flex max-h-0 flex-wrap gap-1.5 overflow-hidden opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100 group-focus-visible:max-h-24 group-focus-visible:opacity-100">{s.highlights.slice(0, 3).map((h) => <li key={h} className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium backdrop-blur">{h}</li>)}</ul>
        </div>
      </Link>
    </Reveal>
  )
}
export function FindCareScene() {
  return (
    <section id="layanan" aria-labelledby="care-h" className="bg-ivory py-24 md:py-36">
      <div className="container-x">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div id="care-h"><SectionHeading eyebrow="Find Your Care" title={['Temukan perawatan', 'yang tepat untuk Anda.']} lead="Sembilan layanan unggulan. Pilih satu untuk melihat dokter, lokasi ruangan, dan informasi pendukung." /></div>
          <Reveal><Link to="/body-explorer" className="inline-flex items-center gap-2 rounded-full border border-teal-deep/20 px-5 py-3 font-display text-sm font-semibold text-teal-deep hover:bg-mint">Atau mulai dari bagian tubuh <ArrowUpRight size={16} aria-hidden /></Link></Reveal>
        </div>
        <div className="grid auto-rows-[minmax(220px,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {services.all.map((s, i) => <Tile key={s.id} s={s} i={i} />)}
        </div>
      </div>
    </section>
  )
}
