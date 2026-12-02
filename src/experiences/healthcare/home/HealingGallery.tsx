import { useRef, useState } from 'react'
import { ServiceImage, GALLERY_DIRS } from '@/components/shared/ServiceImage'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { ArtPlaceholder, type ArtKind } from '@/components/shared/ArtPlaceholder'
import { SectionHeading } from '@/components/shared/Section'
import { LinkButton } from '@/components/ui/button'
import { Parallax, useReducedMotion } from '@/engine/motion'

const slides: { slug: string; kind: ArtKind; title: string; text: string; file: string; to: string }[] = [
  { kind: 'room', title: 'Kamar Rawat Inap', text: 'Empat kelas kamar dengan tur 3D interaktif.', slug: 'kamar-rawat-inap', file: 'room-vip.jpg', to: '/facilities/rawat-inap' },
  { kind: 'garden', title: 'Healing Garden', text: 'Taman atap untuk menarik napas sejenak.', slug: 'healing-garden', file: 'healing-garden.jpg', to: '/facilities/healing-garden' },
  { kind: 'waiting', title: 'Ruang Tunggu', text: 'Cahaya alami, layar antrean, area anak.', slug: 'ruang-tunggu', file: 'waiting-area.jpg', to: '/facilities/ruang-tunggu' },
  { kind: 'lobby', title: 'Main Lobby', text: 'Atrium tropis sebagai titik awal kunjungan.', slug: 'main-lobby', file: 'lobby.jpg', to: '/explore?room=lobby' },
  { kind: 'lab', title: 'Medical Check-up Center', text: 'Alur pemeriksaan satu lantai yang tenang.', slug: 'medical-checkup-center', file: 'mcu.jpg', to: '/facilities/medical-checkup-center' },
]
function Slide({ s }: { s: (typeof slides)[number] }) {
  const [st, setSt] = useState<'pending' | 'loaded' | 'missing'>('pending')
  return st === 'missing'
    ? <ArtPlaceholder kind={s.kind} file={s.file} className="aspect-[4/5] w-full transition-transform duration-1000 group-hover:scale-105" label={s.title} />
    : <div className="relative aspect-[4/5] w-full overflow-hidden bg-mint"><ServiceImage slug={s.slug} dirs={GALLERY_DIRS} alt={s.title} onStatus={setSt} className="h-full w-full transition-transform duration-1000 group-hover:scale-105" /></div>
}
export function HealingGallery() {
  const ref = useRef<HTMLUListElement>(null)
  const reduced = useReducedMotion()
  const go = (d: number) => ref.current?.scrollBy({ left: d * Math.min(560, ref.current.clientWidth * 0.8), behavior: reduced ? 'auto' : 'smooth' })
  return (
    <section id="galeri" aria-labelledby="gal-h" className="overflow-hidden bg-mint py-24 md:py-36">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <div id="gal-h"><SectionHeading eyebrow="A Space for Healing" title={['Ruang yang', 'mendukung pemulihan.']} lead="Geser galeri, atau gunakan tombol panah. Visual saat ini berupa placeholder ilustratif." /></div>
        <div className="flex gap-2"><button onClick={() => go(-1)} aria-label="Slide sebelumnya" className="grid h-12 w-12 place-items-center rounded-full border border-teal-deep/20 text-teal-deep hover:bg-white"><ArrowLeft size={18} /></button><button onClick={() => go(1)} aria-label="Slide berikutnya" className="grid h-12 w-12 place-items-center rounded-full bg-teal-deep text-white hover:bg-teal"><ArrowRight size={18} /></button></div>
      </div>
      <ul ref={ref} tabIndex={0} aria-label="Galeri fasilitas" className="hide-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(1rem,calc((100vw-88rem)/2+3rem))] pb-4 outline-offset-4 focus-visible:outline-teal">
        {slides.map((s, i) => (
          <li key={s.title} className="w-[82vw] shrink-0 snap-center sm:w-[520px]" style={{ marginTop: i % 2 ? 40 : 0 }}>
            <article className="group overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-soft)]">
              <div className="aspect-[4/5] overflow-hidden"><Parallax amount={18} className="h-[120%] w-full -translate-y-[8%]"><Slide s={s} /></Parallax></div>
              <div className="flex items-center justify-between gap-4 p-6"><div><h3 className="font-display text-xl font-bold text-teal-deep">{s.title}</h3><p className="text-sm text-ink/60">{s.text}</p></div><LinkButton to={s.to} variant="soft" size="icon" aria-label={`Lihat ${s.title}`}><ArrowRight size={16} /></LinkButton></div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}
