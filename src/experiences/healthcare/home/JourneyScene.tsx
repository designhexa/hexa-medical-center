import { useEffect, useMemo, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { Pause, Play, ArrowRight } from 'lucide-react'
import { journeys } from '@/data/journeys'
import { hospital } from '@/data/hospital'
import { useJourney } from '@/engine/journey'
import { FloorPlan2D, routeTo, type Segment } from '@/engine/explorer'
import { SectionHeading } from '@/components/shared/Section'
import { LinkButton } from '@/components/ui/button'
import { useReducedMotion } from '@/engine/motion'
import { cn } from '@/utils/cn'

/** Scene 05 — preview interaktif Patient Journey memakai Journey Engine & denah 2D yang sama dengan simulator. */
export function JourneyScene() {
  const cfg = journeys[0]
  const j = useJourney(cfg)
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const [playing, setPlaying] = useState(true)
  const { setFlag, goTo, index } = j
  useEffect(() => { setFlag('penunjang', true); setFlag('resep', true) }, [setFlag])
  useEffect(() => {
    if (reduced || !playing || !inView) return
    const t = setInterval(() => goTo((index + 1) % j.steps.length), 4200)
    return () => clearInterval(t)
  }, [reduced, playing, inView, index, goTo, j.steps.length])

  const room = hospital.roomById(j.step.locationId)!
  const prev = j.index > 0 ? j.steps[j.index - 1] : undefined
  const segs: Segment[] = useMemo(() => (prev && prev.locationId === j.step.locationId ? [{ level: room.level, points: [[room.cx, room.cz], [room.cx + 0.001, room.cz]] as [number, number][] }] : routeTo(hospital, j.step.locationId, prev ? prev.locationId : 'entrance')), [prev, j.step.locationId, room])
  const seg = segs[segs.length - 1]
  return (
    <section id="perjalanan" aria-labelledby="jr-h" className="bg-mint py-24 md:py-36">
      <div className="container-x" ref={ref}>
        <div id="jr-h"><SectionHeading eyebrow="Scene 05 · Your Healthcare Journey" title={['Dari pintu masuk', 'hingga selesai.']} lead="Ikuti rute kunjungan pasien baru. Tahap penunjang dan farmasi hanya berlaku bila diperlukan — selengkapnya di simulator." /></div>
        <div className="mt-12 grid gap-6 lg:grid-cols-[380px_1fr]">
          <div>
            <ol className="space-y-1.5" aria-label="Tahapan perjalanan">
              {j.steps.map((s, i) => (
                <li key={s.id}><button onClick={() => { setPlaying(false); j.goTo(i) }} aria-current={i === j.index ? 'step' : undefined} className={cn('flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition-all duration-500', i === j.index ? 'bg-teal-deep text-white shadow-[var(--shadow-float)]' : 'bg-white/60 text-teal-deep hover:bg-white')}>
                  <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold', i === j.index ? 'bg-sage text-teal-deep' : i < j.index ? 'bg-teal text-white' : 'bg-mint text-teal-deep')}>{i + 1}</span>
                  <span className="min-w-0"><span className="block font-display text-sm font-bold">{s.title}</span>{i === j.index && <span className="mt-0.5 block text-xs text-white/75">{s.summary}</span>}</span>
                </button></li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              {!reduced && <button onClick={() => setPlaying(!playing)} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 font-display text-sm font-semibold text-teal-deep hover:bg-sage/60">{playing ? <><Pause size={15} /> Jeda</> : <><Play size={15} /> Putar</>}</button>}
              <LinkButton to="/patient-journey" variant="dark">Coba simulator lengkap <ArrowRight size={16} /></LinkButton>
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-soft)] sm:p-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><p className="font-display font-bold text-teal-deep">{j.step.title}</p><p className="text-xs font-semibold text-teal-deep/70">Lantai {room.level} · {room.name}</p></div>
            <FloorPlan2D model={hospital} level={seg?.level ?? room.level} highlightIds={[room.id]} selectedRoomId={room.id} segment={seg} animateKey={j.step.id} className="aspect-[16/10] w-full" />
            <p className="mt-2 text-xs text-ink/55">Ilustrasi alur contoh — dapat disesuaikan dengan kebijakan rumah sakit.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
