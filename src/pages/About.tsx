import { PageHero } from '@/components/shared/Section'
import { LinkButton } from '@/components/ui/button'
import { Reveal } from '@/engine/motion'
import { usePageMeta } from '@/hooks/usePageMeta'
const values = [
  { t: 'Explore', d: 'Kenali fasilitas dan ruangan secara visual sebelum Anda datang.' },
  { t: 'Understand', d: 'Pahami alur kunjungan dan prosedur pemeriksaan dengan bahasa yang jelas.' },
  { t: 'Prepare', d: 'Siapkan diri dan dokumen dengan checklist yang membantu, bukan membingungkan.' },
]
export default function About() {
  usePageMeta('Tentang Kami', 'Tentang HEXA Medical Center dan HEXA Experience Engine — situs rumah sakit demonstrasi yang interaktif.')
  return (
    <>
      <PageHero eyebrow="Tentang Kami" title={['Pengalaman kesehatan', 'yang lebih baik.']} lead="HEXA Medical Center adalah rumah sakit fiktif — flagship demonstrasi dari HEXA Experience Engine." />
      <div className="container-x space-y-16 py-14 md:py-20">
        <ul className="grid gap-5 md:grid-cols-3">{values.map((v, i) => <li key={v.t}><Reveal delay={i * 0.1} className="h-full"><div className="h-full rounded-[var(--radius-card)] bg-white p-8 shadow-[var(--shadow-soft)]"><p className="font-display text-5xl font-extrabold text-sage">0{i + 1}</p><h2 className="display-md mt-4 text-teal-deep">{v.t}</h2><p className="mt-3 text-ink/70">{v.d}</p></div></Reveal></li>)}</ul>
        <Reveal><section className="rounded-[var(--radius-card)] bg-teal-deep p-8 text-white on-dark md:p-14"><p className="eyebrow">HEXA Experience Engine</p><h2 className="display-md mt-3 max-w-2xl">Satu fondasi, banyak industri.</h2><p className="mt-4 max-w-2xl text-white/75">Situs ini dibangun di atas engine modular — Scene, 3D Explorer, Hotspot, Journey, Motion, dan Content — yang dapat dipakai ulang untuk properti, perkapalan, manufaktur, pendidikan, dan showroom produk.</p><LinkButton to="/explore" variant="light" className="mt-7">Coba Hospital Explorer</LinkButton></section></Reveal>
        <p className="max-w-3xl text-sm text-ink/60">Seluruh nama, dokter, jadwal, tarif, dan layanan di situs ini adalah fiktif dan hanya untuk demonstrasi. Informasi tidak menggantikan nasihat, diagnosis, atau perawatan medis profesional.</p>
      </div>
    </>
  )
}
