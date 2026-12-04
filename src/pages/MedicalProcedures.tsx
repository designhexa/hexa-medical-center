import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock } from 'lucide-react'
import { procedures } from '@/data/procedures'
import { PageHero } from '@/components/shared/Section'
import { Icon } from '@/components/shared/icons'
import { Badge } from '@/components/ui/badge'
import { Reveal } from '@/engine/motion'
import { usePageMeta } from '@/hooks/usePageMeta'
export default function MedicalProcedures() {
  usePageMeta('Teknologi Medis', 'Pelajari prosedur pemeriksaan medis melalui visualisasi interaktif: MRI, CT Scan, USG, laboratorium, digital X-ray, dan medical check-up.')
  return (
    <>
      <PageHero eyebrow="Medical Procedure Experience" title={['Pahami prosedurnya,', 'sebelum menjalaninya.']} lead="Visualisasi 3D yang menjelaskan langkah pemeriksaan — dari MRI dan CT Scan hingga USG, rontgen digital, dan laboratorium." />
      <div className="container-x py-14 md:py-20"><ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {procedures.all.map((p, i) => (
          <li key={p.id}><Reveal delay={(i % 3) * 0.08}><Link to={p.id === 'mcu' ? '/medical-checkup' : `/medical-procedures/${p.slug}`} className="group flex h-full min-h-64 flex-col justify-between rounded-[var(--radius-card)] border border-teal/10 bg-white p-7 shadow-[var(--shadow-soft)] transition-transform duration-500 hover:-translate-y-1">
            <div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-deep text-sage"><Icon name={p.icon} size={24} /></span>{p.status === 'ready' ? <Badge tone="dark">Interaktif 3D</Badge> : p.id === 'mcu' ? <Badge tone="outline">Lihat paket</Badge> : <Badge tone="outline">Segera hadir</Badge>}</div>
            <div><h2 className="flex items-start justify-between gap-2 font-display text-2xl font-bold text-teal-deep">{p.name}<ArrowUpRight className="shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden /></h2><p className="mt-2 text-sm text-ink/65">{p.short}</p><p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-teal"><Clock size={13} aria-hidden />Durasi umum {p.duration}</p></div>
          </Link></Reveal></li>
        ))}
      </ul></div>
    </>
  )
}
