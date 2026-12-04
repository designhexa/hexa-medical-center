import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react'
import { procedures } from '@/data/procedures'
import { PageHero } from '@/components/shared/Section'
import { Icon } from '@/components/shared/icons'
import { MriExperience } from '@/experiences/healthcare/medical-procedure/MriExperience'
import { GuidedProcedure } from '@/experiences/healthcare/medical-procedure/GuidedProcedure'
import { guides, type GuideKind } from '@/data/procedureGuides'
import { ComingSoon } from '@/components/shared/ComingSoon'
import { usePageMeta } from '@/hooks/usePageMeta'
import NotFound from './NotFound'

export default function ProcedureDetail() {
  const { slug } = useParams()
  const p = procedures.all.find((x) => x.slug === slug)
  usePageMeta(p?.name, p?.about)
  if (!p) return <NotFound />
  if (p.status !== 'ready') return <ComingSoon title={p.name} description={p.about} backTo="/medical-procedures" backLabel="Kembali ke Teknologi Medis" />
  const guide = guides[p.id as GuideKind]
  // navigasi berputar di antara teknologi yang memiliki halaman detail
  const list = procedures.all.filter((x) => x.status === 'ready')
  const idx = list.findIndex((x) => x.id === p.id)
  const prev = list[(idx - 1 + list.length) % list.length]
  const next = list[(idx + 1) % list.length]
  const nav = (
    <nav aria-label="Navigasi teknologi medis" className="flex items-center justify-between gap-3">
      <Link to="/medical-procedures" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 transition hover:bg-white/10"><LayoutGrid size={15} aria-hidden /> Semua teknologi</Link>
      <div className="flex items-center gap-2">
        <span className="hidden text-sm text-white/55 sm:inline">{idx + 1} / {list.length}</span>
        <Link to={`/medical-procedures/${prev.slug}`} aria-label={`Teknologi sebelumnya: ${prev.name}`} title={prev.name} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white transition hover:bg-white/10"><ArrowLeft size={17} aria-hidden /></Link>
        <Link to={`/medical-procedures/${next.slug}`} aria-label={`Teknologi berikutnya: ${next.name}`} title={next.name} className="grid h-10 w-10 place-items-center rounded-full bg-white text-teal-deep transition hover:bg-sage"><ArrowRight size={17} aria-hidden /></Link>
      </div>
    </nav>
  )
  return (
    <>
      <PageHero nav={nav} eyebrow="Teknologi Medis" title={[`${p.name.startsWith('Pemeriksaan') ? p.name : `Pemeriksaan ${p.name}`},`, 'langkah demi langkah.']} lead={p.about} />
      <div className="container-x py-10 md:py-14">
        {p.id === 'mri' ? <MriExperience key={p.id} /> : guide ? <GuidedProcedure key={p.id} guide={guide} /> : null}
        <nav aria-label="Teknologi medis lainnya" className="mt-12 grid gap-4 sm:grid-cols-2">
          {([['prev', prev, 'Teknologi sebelumnya'], ['next', next, 'Teknologi berikutnya']] as const).map(([dir, x, label]) => (
            <Link key={dir} to={`/medical-procedures/${x.slug}`} className={`group flex items-center gap-4 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 ${dir === 'next' ? 'sm:flex-row-reverse sm:text-right' : ''}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint text-teal-deep transition group-hover:bg-teal group-hover:text-white">{dir === 'prev' ? <ArrowLeft size={17} aria-hidden /> : <ArrowRight size={17} aria-hidden />}</span>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-teal-deep text-sage"><Icon name={x.icon} size={24} /></span>
              <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wider text-ink/45">{label}</span><span className="block truncate font-display font-bold text-teal-deep">{x.name}</span><span className="block truncate text-sm text-ink/60">{x.short}</span></span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
