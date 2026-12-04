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
  usePageMeta('Tentang Kami', 'Tentang HEXA Medical Center — rumah sakit modern yang mengutamakan kenyamanan dan kejelasan informasi bagi pasien.')
  return (
    <>
      <PageHero eyebrow="Tentang Kami" title={['Pengalaman kesehatan', 'yang lebih baik.']} lead="HEXA Medical Center hadir dengan layanan spesialis, teknologi diagnostik modern, dan ruang yang dirancang untuk mendukung pemulihan." />
      <div className="container-x space-y-16 py-14 md:py-20">
        <ul className="grid gap-5 md:grid-cols-3">{values.map((v, i) => <li key={v.t}><Reveal delay={i * 0.1} className="h-full"><div className="h-full rounded-[var(--radius-card)] bg-white p-8 shadow-[var(--shadow-soft)]"><p className="font-display text-5xl font-extrabold text-sage">0{i + 1}</p><h2 className="display-md mt-4 text-teal-deep">{v.t}</h2><p className="mt-3 text-ink/70">{v.d}</p></div></Reveal></li>)}</ul>
        <Reveal><section className="rounded-[var(--radius-card)] bg-teal-deep p-8 text-white on-dark md:p-14"><p className="eyebrow">Komitmen Kami</p><h2 className="display-md mt-3 max-w-2xl">Perawatan yang jelas, tenang, dan manusiawi.</h2><p className="mt-4 max-w-2xl text-white/75">Kami percaya pasien yang memahami fasilitas dan alur pemeriksaannya akan datang dengan lebih tenang. Karena itu kami membuka ruang-ruang kami secara virtual — dari lobi hingga ruang MRI — agar Anda dapat mengenalnya sebelum berkunjung.</p><LinkButton to="/explore" variant="light" className="mt-7">Jelajahi Rumah Sakit</LinkButton></section></Reveal>
        <p className="max-w-3xl text-sm text-ink/60">Informasi di situs ini bersifat umum dan tidak menggantikan nasihat, diagnosis, atau perawatan medis profesional.</p>
      </div>
    </>
  )
}
