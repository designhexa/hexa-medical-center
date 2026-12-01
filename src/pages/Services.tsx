import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { services } from '@/data/services'
import { PageHero } from '@/components/shared/Section'
import { Icon } from '@/components/shared/icons'
import { Reveal } from '@/engine/motion'
import { usePageMeta } from '@/hooks/usePageMeta'

export default function Services() {
  usePageMeta('Layanan Kesehatan', 'Daftar layanan kesehatan HEXA Medical Center: jantung, anak, kandungan, gigi, penyakit dalam, orthopedi, mata, saraf, dan medical check-up.')
  return (
    <>
      <PageHero eyebrow="Layanan Kesehatan" title={['Temukan layanan', 'yang tepat untuk Anda.']} lead="Pilih layanan, kenali ruangannya, dan temukan dokter terkait." />
      <div className="container-x py-14 md:py-20">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.all.map((s, i) => (
            <li key={s.id}><Reveal delay={(i % 3) * 0.08}>
              <Link to={`/services/${s.slug}`} className="group flex h-full min-h-60 flex-col justify-between rounded-[var(--radius-card)] p-7 text-white transition-transform duration-500 hover:-translate-y-1" style={{ background: s.tone }}>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><Icon name={s.icon} size={24} /></span>
                <span><span className="flex items-start justify-between gap-2 font-display text-2xl font-bold leading-tight">{s.name}<ArrowUpRight className="shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden /></span><span className="mt-2 block text-sm text-white/75">{s.short}</span></span>
              </Link>
            </Reveal></li>
          ))}
        </ul>
      </div>
    </>
  )
}
