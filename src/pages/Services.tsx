import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ServiceImage } from '@/components/shared/ServiceImage'
import { cn } from '@/utils/cn'
import type { Service } from '@/types'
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
            <li key={s.id}><Reveal delay={(i % 3) * 0.08}><ServiceCard s={s} /></Reveal></li>
          ))}
        </ul>
      </div>
    </>
  )
}

function ServiceCard({ s }: { s: Service }) {
  const [hasImg, setHasImg] = useState(false)
  return (
    <Link to={`/services/${s.slug}`} className="group relative flex h-full min-h-72 flex-col justify-between overflow-hidden rounded-[var(--radius-card)] p-7 text-white transition-transform duration-500 hover:-translate-y-1" style={{ background: s.tone }}>
      <ServiceImage slug={s.slug} className={cn('absolute inset-0 h-full w-full transition-transform duration-1000 ease-[var(--ease-out-expo)] group-hover:scale-105', !hasImg && 'opacity-0')} onStatus={(st) => setHasImg(st === 'loaded')} />
      {hasImg && <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(to top, ${s.tone}fa 0%, ${s.tone}d9 34%, ${s.tone}80 62%, ${s.tone}30 100%)` }} />}
      <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/15 backdrop-blur"><Icon name={s.icon} size={24} /></span>
      <span className={cn('relative', hasImg && '[text-shadow:0_1px_14px_rgba(4,24,27,.55)]')}><span className="flex items-start justify-between gap-2 font-display text-2xl font-bold leading-tight">{s.name}<ArrowUpRight className="shrink-0 transition group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden /></span><span className="mt-2 block text-sm text-white/80">{s.short}</span></span>
    </Link>
  )
}
