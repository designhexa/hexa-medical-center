import { Phone } from 'lucide-react'
import { MaskReveal, Reveal } from '@/engine/motion'
import { LinkButton } from '@/components/ui/button'

export function ClosingScene() {
  return (
    <section id="langkah" aria-labelledby="close-h" className="relative isolate overflow-hidden bg-teal-deep py-32 text-white on-dark md:py-48">
      <svg aria-hidden className="absolute inset-0 -z-10 h-full w-full opacity-[.14]" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 7 }).map((_, i) => <path key={i} d="M800 400 m-1 -1 l0 0" />)}
        {[120, 220, 340, 480, 640, 820].map((r) => <polygon key={r} points={Array.from({ length: 6 }, (_, k) => `${1120 + r * Math.cos((k * Math.PI) / 3 + Math.PI / 6)},${400 + r * Math.sin((k * Math.PI) / 3 + Math.PI / 6)}`).join(' ')} fill="none" stroke="#b8d5c5" strokeWidth="1.5" />)}
      </svg>
      <div className="container-x">
        <Reveal><p className="eyebrow mb-5">Scene 09 · Your Next Step</p></Reveal>
        <h2 id="close-h" className="display-xl max-w-5xl"><MaskReveal lines={['Perjalanan Kesehatan', 'Anda Dimulai di Sini.']} /></h2>
        <Reveal delay={0.2}><p className="mt-7 max-w-xl text-lg text-white/75">Jelajahi, pahami, dan persiapkan. Kami menunggu Anda — dengan pengalaman yang lebih tenang sejak langkah pertama.</p></Reveal>
        <Reveal delay={0.35}><div className="mt-10 flex flex-wrap gap-3"><LinkButton to="/appointment" size="lg" variant="light">Buat Janji Temu</LinkButton><LinkButton to="/doctors" size="lg" variant="glass">Temukan Dokter</LinkButton><LinkButton to="/contact" size="lg" variant="glass"><Phone size={18} /> Hubungi Kami</LinkButton></div></Reveal>
      </div>
    </section>
  )
}
