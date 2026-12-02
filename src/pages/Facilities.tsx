import { Link } from 'react-router-dom'
import { PageHero } from '@/components/shared/Section'
import { RoomShowcase } from '@/experiences/healthcare/room-showcase/RoomShowcase'
import { facilities } from '@/data/facilities'
import { ArtPlaceholder, type ArtKind } from '@/components/shared/ArtPlaceholder'
import { usePageMeta } from '@/hooks/usePageMeta'
const kind: Record<string, ArtKind> = { 'rawat-inap': 'room', 'healing-garden': 'garden', 'ruang-tunggu': 'waiting', igd: 'lobby', 'medical-checkup-center': 'lab', rehabilitasi: 'waiting' }
const fileFor: Record<string, string> = {"rawat-inap": "room-standard", "healing-garden": "healing-garden", "ruang-tunggu": "waiting-area", "igd": "lobby", "medical-checkup-center": "mcu", "rehabilitasi": "waiting-area"}
export default function Facilities() {
  usePageMeta('Fasilitas', 'Fasilitas HEXA Medical Center: kamar rawat inap dengan tur virtual interaktif, healing garden, ruang tunggu, dan lainnya.')
  return (
    <>
      <PageHero eyebrow="Interactive Room Showcase" title={['Lihat kamarnya,', 'rasakan suasananya.']} lead="Jelajahi ruang rawat inap secara 3D, bandingkan kelas kamar, dan kenali fasilitas pendukung." />
      <div className="container-x space-y-20 py-10 md:py-14">
        <RoomShowcase />
        <section aria-labelledby="fac"><h2 id="fac" className="display-lg mb-8 text-teal-deep">Fasilitas lainnya</h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{facilities.all.filter((f) => f.slug !== 'rawat-inap').map((f) => (
            <li key={f.id}><Link to={`/facilities/${f.slug}`} className="group block overflow-hidden rounded-[var(--radius-card)] border border-teal/10 bg-white shadow-[var(--shadow-soft)]"><ArtPlaceholder kind={kind[f.slug] ?? 'lobby'} file={`${fileFor[f.slug] ?? 'lobby'}.svg`} className="aspect-[4/3] transition-transform duration-700 group-hover:scale-[1.03]" label={f.name} /><div className="p-5"><p className="eyebrow">{f.kind}</p><h3 className="mt-1 text-xl font-bold text-teal-deep">{f.name}</h3><p className="mt-1 text-sm text-ink/65">{f.short}</p></div></Link></li>))}</ul></section>
      </div>
    </>
  )
}
