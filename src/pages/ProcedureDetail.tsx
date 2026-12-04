import { useParams } from 'react-router-dom'
import { procedures } from '@/data/procedures'
import { PageHero } from '@/components/shared/Section'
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
  return (<><PageHero eyebrow="Teknologi Medis" title={[`${p.name.startsWith('Pemeriksaan') ? p.name : `Pemeriksaan ${p.name}`},`, 'langkah demi langkah.']} lead={p.about} /><div className="container-x py-10 md:py-14">{p.id === 'mri' ? <MriExperience /> : guide ? <GuidedProcedure guide={guide} /> : null}</div></>)
}
