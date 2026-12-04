import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock } from 'lucide-react'
import { procedures } from '@/data/procedures'
import { PageHero } from '@/components/shared/Section'
import { Icon } from '@/components/shared/icons'
import { Badge } from '@/components/ui/badge'
import { Reveal } from '@/engine/motion'
import { usePageMeta } from '@/hooks/usePageMeta'
/** Gambar sampul kartu (4:3): foto ruang alat di public/images/teknologi dan foto MCU dari halaman fasilitas. */
const COVER: Record<string, string> = {
  mri: '/images/teknologi/ruang-mri.webp',
  ct: '/images/teknologi/ruang-ct.webp',
  usg: '/images/teknologi/ruang-usg.webp',
  lab: '/images/teknologi/ruang-lab.webp',
  xray: '/images/teknologi/ruang-xray.webp',
  mcu: '/images/fasilitas/medical-checkup-center.webp',
}

export default function MedicalProcedures() {
  usePageMeta('Teknologi Medis', 'Pelajari prosedur pemeriksaan medis melalui visualisasi interaktif: MRI, CT Scan, USG, laboratorium, digital X-ray, dan medical check-up.')
  return (
    <>
      <PageHero eyebrow="Medical Procedure Experience" title={['Pahami prosedurnya,', 'sebelum menjalaninya.']} lead="Visualisasi 3D yang menjelaskan langkah pemeriksaan — dari MRI dan CT Scan hingga USG, rontgen digital, dan laboratorium." />
      <div className="container-x py-14 md:py-20"><ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {procedures.all.map((p, i) => (
          <li key={p.id}><Reveal delay={(i % 3) * 0.08} className="h-full"><Link to={p.id === 'mcu' ? '/medical-checkup' : `/medical-procedures/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-teal/10 bg-white shadow-[var(--shadow-soft)] transition-transform duration-500 hover:-translate-y-1">
            <div className="relative aspect-[4/3] overflow-hidden bg-mint">
              <img src={COVER[p.id] ?? '/images/teknologi/ruang-mri.webp'} alt="" loading={i < 3 ? 'eager' : 'lazy'} decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute right-4 top-4">{p.status === 'ready' ? <Badge tone="dark">Interaktif 3D</Badge> : p.id === 'mcu' ? <Badge tone="dark">Lihat paket</Badge> : <Badge tone="outline">Segera hadir</Badge>}</span>
            </div>
            <div className="relative flex flex-1 flex-col px-7 pb-7 pt-9">
              <span className="absolute -top-6 left-7 grid h-12 w-12 place-items-center rounded-2xl bg-teal-deep text-sage shadow-[var(--shadow-float)]"><Icon name={p.icon} size={24} /></span>
              <h2 className="flex items-start justify-between gap-2 font-display text-2xl font-bold text-teal-deep">{p.name}<ArrowUpRight className="shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden /></h2><p className="mt-2 flex-1 text-sm text-ink/65">{p.short}</p><p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-teal"><Clock size={13} aria-hidden />Durasi umum {p.duration}</p>
            </div>
          </Link></Reveal></li>
        ))}
      </ul></div>
    </>
  )
}
