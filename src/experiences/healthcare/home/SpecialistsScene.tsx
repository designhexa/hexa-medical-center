import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Clock, MapPin } from 'lucide-react'
import { doctors } from '@/data/doctors'
import { Portrait } from '@/components/shared/Portrait'
import { SectionHeading } from '@/components/shared/Section'
import { LinkButton } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useReducedMotion } from '@/engine/motion'
import { cn } from '@/utils/cn'

const featured = ['dr-anindya', 'dr-citra', 'dr-hendra', 'dr-fajar', 'dr-joko', 'dr-lukman'].map((id) => doctors.byId(id)!)
export function SpecialistsScene() {
  const [i, setI] = useState(0)
  const d = featured[i]
  const reduced = useReducedMotion()
  return (
    <section id="dokter" aria-labelledby="sp-h" className="bg-ivory py-24 md:py-36">
      <div className="container-x">
        <div id="sp-h" className="flex flex-wrap items-end justify-between gap-6"><SectionHeading eyebrow="Scene 07 · Meet Our Specialists" title={['Kenali dokter', 'yang akan mendampingi.']} /><Badge tone="outline">Data dokter fiktif · demonstrasi</Badge></div>
        <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <AnimatePresence mode="wait">
            <motion.div key={d.id} initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -16 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="grid gap-6 sm:grid-cols-[minmax(0,260px)_1fr]">
              <Portrait id={d.id} name={d.name} tone={d.tone} className="aspect-[4/5] w-full rounded-[var(--radius-card)] shadow-[var(--shadow-soft)]" />
              <div className="flex flex-col">
                <p className="eyebrow">{d.specialty}</p>
                <h3 className="display-md mt-2 text-teal-deep">{d.name}</h3><p className="font-display font-semibold text-teal">{d.title}</p>
                <p className="mt-4 text-ink/70">{d.bio}</p>
                <ul className="mt-5 space-y-2 text-sm text-ink/75"><li className="flex gap-2"><Clock size={15} className="mt-0.5 text-teal" aria-hidden />{d.days.length > 4 ? `${d.days[0]}–${d.days[d.days.length - 1]}` : d.days.join(', ')} · {d.hours}</li><li className="flex gap-2"><MapPin size={15} className="mt-0.5 text-teal" aria-hidden />{d.room}</li></ul>
                <div className="mt-auto flex flex-wrap gap-2 pt-6"><LinkButton to={`/appointment?doctor=${d.id}`}>Buat Janji Temu</LinkButton><LinkButton to={`/doctors/${d.id}`} variant="ghost">Detail profil</LinkButton></div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div>
            <ul role="tablist" aria-label="Pilih dokter" className="divide-y divide-teal/10 border-y border-teal/10">
              {featured.map((f, k) => (
                <li key={f.id}><button role="tab" aria-selected={k === i} onClick={() => setI(k)} onMouseEnter={() => setI(k)} className="group flex w-full items-center gap-5 py-4 text-left">
                  <span className={cn('font-display text-sm font-bold transition-colors', k === i ? 'text-teal' : 'text-ink/30')}>0{k + 1}</span>
                  <span className="flex-1"><span className={cn('block font-display text-xl font-bold transition-all duration-300 md:text-2xl', k === i ? 'translate-x-2 text-teal-deep' : 'text-ink/45 group-hover:text-teal-deep')}>{f.name}</span><span className="text-sm text-ink/55">{f.specialty}</span></span>
                  <ArrowUpRight size={20} className={cn('transition-all', k === i ? 'text-teal opacity-100' : 'opacity-0')} aria-hidden />
                </button></li>
              ))}
            </ul>
            <LinkButton to="/doctors" variant="dark" className="mt-6">Lihat semua dokter</LinkButton>
          </div>
        </div>
      </div>
    </section>
  )
}
