import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw, SkipBack, SkipForward, ChevronDown, ShieldCheck } from 'lucide-react'
import type { ProcedureGuide } from '@/data/procedureGuides'
import { HotspotPanel, type Hotspot } from '@/engine/hotspot'
import { useReducedMotion } from '@/engine/motion'
import { supportsWebGL } from '@/utils/webgl'
import { Button } from '@/components/ui/button'
import { Disclaimer } from '@/components/shared/Section'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { ViewportSkeleton } from '@/components/shared/Skeleton'
import { cn } from '@/utils/cn'

const ProcedureScene = lazy(() => import('./ProcedureScene'))

/** Pengalaman prosedur bertahap (CT, USG, X-Ray, Lab) — pola yang sama dengan MriExperience. */
export function GuidedProcedure({ guide }: { guide: ProcedureGuide }) {
  const { steps, hotspots, prep, faq, note, kind } = guide
  const reduced = useReducedMotion()
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [hot, setHot] = useState<Hotspot | null>(null)
  const [nonce, setNonce] = useState(0)
  const [webgl] = useState(() => supportsWebGL())
  const step = steps[i]
  const raf = useRef(0)
  useEffect(() => { setI(0); setElapsed(0); setPlaying(false); setHot(null) }, [kind])

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    const tick = (n: number) => {
      const dt = (n - last) / 1000; last = n
      setElapsed((e) => {
        const ne = e + dt
        if (ne >= step.duration) {
          if (i >= steps.length - 1) { setPlaying(false); return step.duration }
          setI(i + 1); setHot(hotFor(i + 1)); return 0
        }
        return ne
      })
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [playing, i, step.duration, steps.length])

  // penanda yang relevan dengan tahap dibuka otomatis
  const hotFor = (k: number) => hotspots.find((h) => h.id === steps[k]?.hotspot) ?? null
  const go = (n: number) => { const k = Math.max(0, Math.min(steps.length - 1, n)); setI(k); setElapsed(0); setHot(hotFor(k)) }
  const replay = () => { go(0); setNonce((x) => x + 1); setPlaying(true) }
  const total = steps.reduce((a, s) => a + s.duration, 0)
  const done = steps.slice(0, i).reduce((a, s) => a + s.duration, 0) + elapsed

  return (
    <div className="space-y-8">
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="relative min-h-[420px] overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-b from-[#d7e9e6] to-[#eef5f0] shadow-[var(--shadow-soft)] lg:h-[560px]">
          {webgl ? (
            <ErrorBoundary fallback={<ViewportSkeleton label="3D tidak dapat dimuat" />}>
              <Suspense fallback={<ViewportSkeleton label="Memuat model 3D…" />}>
                <ProcedureScene kind={kind} step={step} hotspots={hotspots} activeHotspot={hot?.id ?? null} onSelectHotspot={(h) => setHot(h)} reduced={reduced} nonce={nonce} />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <div className="grid h-full place-items-center p-8 text-center text-teal-deep"><p>Tampilan 3D tidak tersedia di perangkat ini. Ikuti penjelasan tahap demi tahap di samping.</p></div>
          )}
          <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-teal-deep px-3 py-1 text-xs font-semibold text-white">Visualisasi 3D</div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-[var(--radius-card)] border border-teal/10 bg-white p-6 shadow-[var(--shadow-soft)]">
            <p className="eyebrow">Tahap {i + 1} dari {steps.length}</p>
            <h2 key={step.id} className="display-md mt-2 text-teal-deep">{step.title}</h2>
            <p className="mt-3 text-[0.95rem] text-ink/75" aria-live="polite">{step.text}</p>
            {hot && <div className="mt-4"><HotspotPanel hotspot={hot} onClose={() => setHot(null)} /></div>}
            {!hot && webgl && <p className="mt-4 text-xs text-ink/55">Klik penanda bernomor pada model untuk melihat detail alat.</p>}
          </div>
          <div className="rounded-[var(--radius-card)] border border-teal/10 bg-white p-5 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Tahap sebelumnya"><SkipBack size={16} /></Button>
              <Button size="lg" onClick={() => { if (!playing && i === steps.length - 1 && elapsed >= step.duration - 0.01) replay(); else setPlaying(!playing) }} aria-label={playing ? 'Jeda' : 'Putar'}>{playing ? <><Pause size={18} /> Jeda</> : <><Play size={18} /> Putar</>}</Button>
              <Button variant="ghost" size="icon" onClick={() => go(i + 1)} disabled={i === steps.length - 1} aria-label="Tahap berikutnya"><SkipForward size={16} /></Button>
              <Button variant="soft" size="icon" onClick={replay} aria-label="Ulangi dari awal"><RotateCcw size={16} /></Button>
            </div>
            <div className="mt-5" role="progressbar" aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.round(done)} aria-label="Progres tahapan">
              <div className="flex gap-1">
                {steps.map((s, k) => (
                  <button key={s.id} onClick={() => go(k)} aria-label={`Tahap ${k + 1}: ${s.title}`} aria-current={k === i ? 'step' : undefined} className="group relative h-7 flex-1">
                    <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-mint group-hover:bg-sage">
                      <span className="block h-full rounded-full bg-teal" style={{ width: k < i ? '100%' : k === i ? `${Math.min(100, (elapsed / s.duration) * 100)}%` : '0%' }} />
                    </span>
                  </button>
                ))}
              </div>
              <ol className="mt-2 hidden gap-1 text-[10px] leading-tight text-ink/55 sm:grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>{steps.map((s, k) => <li key={s.id} className={cn(k === i && 'font-bold text-teal-deep')}>{s.title.split(' ').slice(0, 2).join(' ')}</li>)}</ol>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-soft)]" aria-labelledby="prep">
          <h2 id="prep" className="display-md mb-4 flex items-center gap-2 text-teal-deep"><ShieldCheck className="text-teal" aria-hidden /> Persiapan pemeriksaan</h2>
          <ul className="space-y-2.5 text-[0.95rem] text-ink/80">{prep.map((p) => <li key={p} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" aria-hidden />{p}</li>)}</ul>
          <p className="mt-4 text-xs text-ink/55">Selalu ikuti instruksi dari petugas dan dokter Anda.</p>
        </section>
        <section className="rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-soft)]" aria-labelledby="faq">
          <h2 id="faq" className="display-md mb-3 text-teal-deep">Pertanyaan umum</h2>
          <div className="divide-y divide-teal/10">
            {faq.map((f) => (
              <details key={f.q} className="group py-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display font-semibold text-teal-deep">{f.q}<ChevronDown size={18} className="shrink-0 transition group-open:rotate-180" aria-hidden /></summary><p className="mt-2 text-sm text-ink/70">{f.a}</p></details>
            ))}
          </div>
        </section>
      </div>
      <Disclaimer>{note}</Disclaimer>
    </div>
  )
}
