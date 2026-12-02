import { useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { facilities, EMERGENCY } from '@/data/facilities'
import { PageHero, Disclaimer } from '@/components/shared/Section'
import { LinkButton } from '@/components/ui/button'
import { RoomShowcase } from '@/experiences/healthcare/room-showcase/RoomShowcase'
import { ArtPlaceholder, type ArtKind } from '@/components/shared/ArtPlaceholder'
import { usePageMeta } from '@/hooks/usePageMeta'
import NotFound from './NotFound'
const kind: Record<string, ArtKind> = { 'healing-garden': 'garden', 'ruang-tunggu': 'waiting', igd: 'lobby', 'medical-checkup-center': 'lab', rehabilitasi: 'waiting' }
const roomFor: Record<string, string> = { 'healing-garden': 'garden', 'ruang-tunggu': 'waiting', igd: 'igd', 'medical-checkup-center': 'mcu', rehabilitasi: 'rehab' }
const fileFor: Record<string, string> = {"rawat-inap": "room-standard", "healing-garden": "healing-garden", "ruang-tunggu": "waiting-area", "igd": "lobby", "medical-checkup-center": "mcu", "rehabilitasi": "waiting-area"}
export default function FacilityDetail() {
  const { slug } = useParams()
  const f = facilities.all.find((x) => x.slug === slug)
  usePageMeta(f?.name, f?.description)
  if (!f) return <NotFound />
  if (f.slug === 'rawat-inap') return (<><PageHero eyebrow="Fasilitas" title={[f.name]} lead={f.description} /><div className="container-x py-10"><RoomShowcase /></div></>)
  return (
    <>
      <PageHero eyebrow={`Fasilitas · ${f.kind}`} title={[f.name]} lead={f.description}>{f.slug === 'igd' && <a href={`tel:${EMERGENCY.number}`} className="inline-flex h-12 items-center rounded-full bg-alert px-7 font-display font-bold text-white">Hubungi IGD {EMERGENCY.number}</a>}</PageHero>
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 md:py-20">
        <ArtPlaceholder kind={kind[f.slug] ?? 'lobby'} file={`${fileFor[f.slug] ?? 'lobby'}.svg`} className="aspect-[4/3] rounded-[var(--radius-card)]" label={f.name} />
        <div><h2 className="display-md text-teal-deep">Fitur utama</h2><ul className="mt-5 space-y-3">{f.features.map((x) => <li key={x} className="flex gap-3 text-lg"><Check className="mt-1 text-teal" size={20} aria-hidden />{x}</li>)}</ul>
          <div className="mt-8 flex flex-wrap gap-3">{roomFor[f.slug] && <LinkButton to={`/explore?room=${roomFor[f.slug]}`} variant="dark">Lihat di Hospital Explorer</LinkButton>}<LinkButton to="/facilities" variant="ghost">Semua fasilitas</LinkButton></div>
          {f.slug === 'igd' && <p className="mt-6 rounded-2xl bg-alert-soft p-4 text-sm text-[#7a1f19]">{EMERGENCY.note}</p>}
          <Disclaimer className="mt-6">Deskripsi fasilitas bersifat demonstratif.</Disclaimer></div>
      </div>
    </>
  )
}
