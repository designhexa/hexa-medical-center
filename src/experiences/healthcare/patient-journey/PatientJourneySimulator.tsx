import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, RotateCcw, Clock, CheckCircle2, Circle, GitBranch, ArrowUpFromLine, Info } from 'lucide-react'
import { journeys } from '@/data/journeys'
import { hospital } from '@/data/hospital'
import { useJourney, type JourneyConfig } from '@/engine/journey'
import { FloorPlan2D, routeTo, type Segment } from '@/engine/explorer'
import { stairGeom } from '@/engine/explorer/layout'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'
import { useReducedMotion } from '@/engine/motion'

export function PatientJourneySimulator({ initialId = 'baru', compact = false }: { initialId?: string; compact?: boolean }) {
  const [id, setId] = useState(initialId)
  const config = journeys.find((j) => j.id === id) ?? journeys[0]
  return (
    <div>
      <div role="tablist" aria-label="Jenis kunjungan" className="mb-6 flex flex-wrap gap-2">
        {journeys.map((j) => (
          <button key={j.id} role="tab" aria-selected={j.id === id} onClick={() => setId(j.id)} className={cn('rounded-full px-5 py-2.5 font-display text-sm font-semibold transition', j.id === id ? 'bg-teal-deep text-white shadow-[var(--shadow-float)]' : 'bg-white text-teal-deep hover:bg-mint')}>{j.label}</button>
        ))}
      </div>
      <Simulator key={config.id} config={config} compact={compact} />
    </div>
  )
}

function Simulator({ config, compact }: { config: JourneyConfig; compact: boolean }) {
  const j = useJourney(config)
  const reduced = useReducedMotion()
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [viewLevel, setViewLevel] = useState(1)

  const room = hospital.roomById(j.step.locationId)!
  const prev = j.index > 0 ? j.steps[j.index - 1] : undefined
  const segs: Segment[] = useMemo(() => {
    // penunjuk arah khusus: dari tangga (atau pintu masuk di Lt 1) menuju ruangan pemandu, mis. Nurse Station
    if (j.step.guideToId) return routeTo(hospital, j.step.guideToId, 'entrance').slice(-1)
    if (prev && prev.locationId === j.step.locationId) return [{ level: room.level, points: [[room.cx, room.cz], [room.cx + 0.001, room.cz]] }]
    return routeTo(hospital, j.step.locationId, prev ? prev.locationId : 'entrance')
  }, [prev, j.step.locationId, j.step.guideToId, room])
  const dest = segs[segs.length - 1]
  useEffect(() => { setViewLevel(dest?.level ?? room.level) }, [j.step.id, dest?.level, room.level])
  // hanya rute di lantai yang sedang dilihat; lantai lain tidak meminjam rute (mis. dari pintu masuk Lt 1)
  const seg = segs.find((s) => s.level === viewLevel)
  // Lt 2–4 yang tidak dilalui tahap ini: tampilkan petunjuk titik awal dari tangga menuju koridor
  const hint: Segment | undefined = useMemo(() => {
    if (seg || viewLevel === 1) return undefined
    const st = stairGeom(hospital)
    const coreLeft = hospital.coreX - hospital.spec.coreWidth / 2
    return { level: viewLevel, points: [[st.flightX, st.topZ], [st.flightX, 0], [coreLeft - 5, 0]] }
  }, [seg, viewLevel])
  const levels = [...new Set(segs.map((s) => s.level))]
  const crossFloor = segs.length > 1
  const floorName = hospital.floors.find((f) => f.level === viewLevel)?.name
  const hasConsult = j.steps.findIndex((s) => s.id === 'consult')
  const showFlags = config.flags.length > 0 && hasConsult >= 0 && j.index >= hasConsult
  const visited = j.steps.slice(0, j.index + 1)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[1.25fr_1fr]">
      {/* DENAH */}
      <div className="rounded-[var(--radius-card)] border border-teal/10 bg-white p-4 shadow-[var(--shadow-soft)] sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5" role="tablist" aria-label="Lantai pada rute">
            {hospital.floors.map((f) => {
              const involved = levels.includes(f.level)
              return <button key={f.id} role="tab" aria-selected={viewLevel === f.level} onClick={() => setViewLevel(f.level)} className={cn('relative rounded-full px-3.5 py-1.5 text-xs font-bold transition', viewLevel === f.level ? 'bg-teal-deep text-white' : 'bg-mint text-teal-deep hover:bg-sage')}>Lt. {f.level}{involved && viewLevel !== f.level && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-teal ring-2 ring-white" />}</button>
            })}
          </div>
          <p className="text-xs font-semibold text-teal-deep/70">{floorName} · {room.name}</p>
        </div>
        <FloorPlan2D model={hospital} level={viewLevel} highlightIds={j.step.guideToId ? [room.id, j.step.guideToId] : [room.id]} selectedRoomId={room.level === viewLevel ? room.id : null} segment={seg ?? hint} hint={!seg && !!hint} animateKey={`${j.step.id}-${viewLevel}`} className="aspect-[16/10] w-full" />
        <AnimatePresence mode="wait">
          {crossFloor && (
            <motion.p key={j.step.id} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-center gap-2 rounded-xl bg-mint/80 px-4 py-2.5 text-sm text-teal-deep">
              <ArrowUpFromLine size={16} aria-hidden /> Rute berlanjut dengan lift/tangga ke Lantai {dest.level}. Pilih tab lantai untuk melihat tiap bagian rute.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* PANEL TAHAPAN */}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="rounded-[var(--radius-card)] border border-teal/10 bg-white p-6 shadow-[var(--shadow-soft)]">
          <p className="eyebrow">Tahap {j.index + 1} dari {j.steps.length} · {config.label}</p>
          <div role="progressbar" aria-valuemin={1} aria-valuemax={j.steps.length} aria-valuenow={j.index + 1} aria-label="Progres perjalanan" className="mb-5 mt-3 flex items-center gap-1">
            {j.steps.map((s, i) => (
              <button key={s.id} onClick={() => j.goTo(i)} aria-label={`Ke tahap ${i + 1}: ${s.title}`} aria-current={i === j.index ? 'step' : undefined} className="group flex-1 py-2">
                <motion.span layout={!reduced} className={cn('block h-1.5 rounded-full transition-colors', i < j.index ? 'bg-teal' : i === j.index ? 'bg-teal-deep' : 'bg-mint group-hover:bg-sage', s.requires && i > j.index && 'opacity-60')} />
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={j.step.id} initial={reduced ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={reduced ? undefined : { opacity: 0, x: -18 }} transition={{ duration: 0.3 }}>
              <h2 className="display-md text-teal-deep">{j.step.title}</h2>
              <p className="mt-1 font-semibold text-teal">{j.step.summary}</p>
              <p className="mt-3 text-[0.95rem] text-ink/75">{j.step.detail}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                {j.step.duration && <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 font-semibold text-teal-deep"><Clock size={14} aria-hidden />{j.step.duration}</span>}
                <span className="rounded-full border border-teal/15 px-3 py-1 text-teal-deep/80">{room.name} · Lt. {room.level}</span>
                {j.step.requires && <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-deep px-3 py-1 text-xs font-semibold text-white"><GitBranch size={12} aria-hidden />Tahap kondisional</span>}
              </div>
              {j.step.checklist && !compact && (
                <fieldset className="mt-5"><legend className="mb-2 font-display text-sm font-bold text-teal-deep">Checklist persiapan</legend>
                  <ul className="space-y-1.5">
                    {j.step.checklist.map((c) => { const k = `${j.step.id}:${c}`; const on = !!checked[k]; return (
                      <li key={c}><button onClick={() => setChecked({ ...checked, [k]: !on })} aria-pressed={on} className="flex w-full items-start gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-mint/60">{on ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-teal" aria-hidden /> : <Circle size={18} className="mt-0.5 shrink-0 text-ink/30" aria-hidden />}<span className={on ? 'text-ink/50 line-through' : 'text-ink/80'}>{c}</span></button></li>
                    ) })}
                  </ul></fieldset>
              )}
              {j.step.note && <p className="mt-4 flex items-start gap-2 rounded-xl bg-mint/60 p-3 text-xs text-teal-deep/80"><Info size={14} className="mt-0.5 shrink-0" aria-hidden />{j.step.note}</p>}
            </motion.div>
          </AnimatePresence>

          {j.isLast && (
            <div className="mt-5 rounded-2xl bg-teal-deep p-4 text-white on-dark"><p className="eyebrow mb-2">Ringkasan perjalanan</p><ol className="space-y-1 text-sm">{visited.map((s, i) => <li key={s.id} className="flex gap-2"><span className="text-sage">{i + 1}.</span>{s.title}</li>)}</ol></div>
          )}

          <div className="mt-6 flex items-center justify-between gap-2">
            <Button variant="ghost" onClick={j.prev} disabled={j.isFirst}><ArrowLeft size={16} /> Sebelumnya</Button>
            {j.isLast ? <Button onClick={j.reset} variant="dark"><RotateCcw size={16} /> Ulangi panduan</Button> : <Button onClick={j.next}>Selanjutnya <ArrowRight size={16} /></Button>}
          </div>
        </div>

        {config.flags.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-teal/10 bg-white p-5 shadow-[var(--shadow-soft)]">
            <p className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-teal-deep"><GitBranch size={16} aria-hidden /> Percabangan skenario</p>
            {!showFlags && <p className="mb-3 text-xs text-ink/55">Pilihan ini berlaku setelah tahap konsultasi — tidak semua pasien melalui semua tahapan.</p>}
            <div className="space-y-2">
              {config.flags.map((f) => (
                <label key={f.key} className={cn('flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition', j.flags[f.key] ? 'border-teal bg-mint/70' : 'border-teal/10 hover:bg-mint/40')}>
                  <input type="checkbox" checked={!!j.flags[f.key]} onChange={(e) => j.setFlag(f.key, e.target.checked)} className="mt-1 h-4 w-4 accent-[#087f83]" />
                  <span><span className="block text-sm font-semibold text-teal-deep">{f.question}</span><span className="text-xs text-ink/60">{f.hint}</span></span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
