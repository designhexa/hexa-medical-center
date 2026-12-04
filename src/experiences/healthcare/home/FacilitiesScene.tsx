import { useRef, useState } from 'react'
import { useMotionValueEvent, useTransform } from 'framer-motion'
import { Layers, ChevronLeft, ChevronRight, ChevronsDown } from 'lucide-react'
import { SceneSection, useSceneProgress, LazyMount } from '@/engine/scene'
import { LazyExplorerCanvas } from '@/engine/explorer/LazyExplorerCanvas'
import { FloorPlan2D } from '@/engine/explorer'
import { hospital } from '@/data/hospital'
import { LinkButton } from '@/components/ui/button'
import { ViewportSkeleton } from '@/components/shared/Skeleton'
import { useReducedMotion } from '@/engine/motion'
import { supportsWebGL } from '@/utils/webgl'
import { cn } from '@/utils/cn'

/** Titik progress tiap tahap cerita: gedung utuh, lantai terpisah, lalu Lantai 1–4 (tengah rentang tiap lantai). */
const STEPS = [0, 0.56, ...[0, 1, 2, 3].map((k) => 0.62 + ((k + 0.5) / 4) * 0.38)]
const stepOf = (v: number) => STEPS.reduce((acc, t, i) => (v >= t - 0.015 ? i : acc), 0)

/**
 * Tombol navigasi tahap: alternatif scroll untuk layar sentuh atau mouse tanpa roda.
 * Menggulir halaman ke posisi progress tahap; "Lewati" melompat ke bagian setelah section ini.
 */
function StepControls({ stepIdx, labels, anchor, reduced }: { stepIdx: number; labels: string[]; anchor: React.RefObject<HTMLDivElement | null>; reduced: boolean }) {
  const go = (target: number | 'exit') => {
    const sec = anchor.current?.closest('section') as HTMLElement | null
    if (!sec) return
    const top = sec.getBoundingClientRect().top + window.scrollY
    const span = sec.offsetHeight - window.innerHeight
    const y = target === 'exit' ? top + sec.offsetHeight + 2 : top + STEPS[target] * span + (target === 0 ? 0 : 2)
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
  }
  const last = STEPS.length - 1
  const btn = 'grid h-10 w-10 shrink-0 place-items-center rounded-full transition disabled:opacity-35 disabled:pointer-events-none'
  return (
    <nav aria-label="Navigasi tahap fasilitas" className="pointer-events-auto flex items-center gap-1.5 rounded-full glass-nav p-1.5 shadow-[var(--shadow-float)]">
      <button type="button" onClick={() => go(stepIdx - 1)} disabled={stepIdx <= 0} aria-label="Tahap sebelumnya" className={cn(btn, 'text-teal-deep hover:bg-mint')}><ChevronLeft size={19} aria-hidden /></button>
      <p className="w-[9.5rem] truncate px-1 text-center text-xs font-semibold text-teal-deep sm:w-auto sm:min-w-[10rem] sm:max-w-[18rem] sm:text-sm" aria-live="polite">
        <span className="text-teal-deep/55">{stepIdx + 1}/{STEPS.length}</span> · {labels[stepIdx]}
      </p>
      <button type="button" onClick={() => go(stepIdx >= last ? 'exit' : stepIdx + 1)} aria-label={stepIdx >= last ? 'Lanjut ke bagian berikutnya' : 'Tahap berikutnya'} className={cn(btn, 'bg-teal-deep text-white hover:bg-teal')}><ChevronRight size={19} aria-hidden /></button>
      <button type="button" onClick={() => go('exit')} aria-label="Lewati bagian fasilitas" title="Lewati bagian ini" className="flex h-10 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-bold text-teal-deep transition hover:bg-mint sm:text-sm"><ChevronsDown size={16} aria-hidden /><span>Lewati</span></button>
    </nav>
  )
}

function Inner() {
  const p = useSceneProgress()
  const anchor = useRef<HTMLDivElement>(null)
  const [stepIdx, setStepIdx] = useState(0)
  const reduced = useReducedMotion()
  const explode = useTransform(p, [0.12, 0.55], [0, 1])
  const [stage, setStage] = useState(reduced ? -1 : -1)
  const [webgl] = useState(() => supportsWebGL())
  useMotionValueEvent(p, 'change', (v) => { setStage(v < 0.62 ? -1 : Math.min(3, Math.floor(((v - 0.62) / 0.38) * 4))); setStepIdx(stepOf(v)) })
  const floors = [...hospital.floors].reverse()
  const activeFloor = stage >= 0 ? hospital.floors[stage] : null
  const stepLabels = ['Gedung utuh', 'Lantai terpisah', ...hospital.floors.map((f) => `Lantai ${f.level} · ${f.tagline.split(/[,&]/)[0].trim()}`)]
  // mobile: kartu narasi di atas, model 3D mengisi ruang di bawahnya agar tidak tertutup
  return (
    <div ref={anchor} className="relative grid h-full min-h-[680px] grid-rows-[auto_minmax(0,1fr)] bg-gradient-to-b from-[#dcebe4] via-[#eaf3ee] to-[#f8f8f2] lg:grid-cols-[clamp(520px,44vw,660px)_1fr] lg:grid-rows-1">
      <div className="relative z-10 flex flex-col justify-start p-4 pb-0 pt-20 lg:justify-stretch lg:pb-[5px] lg:pt-24 lg:pl-[max(clamp(1rem,4vw,3rem),calc((100vw-88rem)/2+3rem))] lg:pr-4">
        <div className="rounded-[var(--radius-card)] glass-nav p-5 shadow-[var(--shadow-float)] sm:p-6 lg:flex lg:h-full lg:flex-col lg:justify-center lg:overflow-y-auto lg:p-10 lg:[@media(max-height:800px)]:p-7">
          <p className="eyebrow">Explore Our Facilities</p>
          <h2 className="display-lg mt-3 text-teal-deep [@media(max-height:800px)]:lg:text-4xl">Setiap lantai, satu cerita.</h2>
          <p className="mt-3 hidden text-ink/70 sm:block [@media(max-height:740px)]:hidden">Gulir untuk memisahkan gedung menjadi empat lantai. Putar model dengan menyeret.</p>
          <ol className="mt-5 hidden space-y-1.5 sm:block [@media(max-height:800px)]:mt-3 [@media(max-height:800px)]:space-y-1" aria-label="Daftar lantai">
            {floors.map((f) => { const on = activeFloor?.id === f.id; return (
              <li key={f.id} className={cn('flex items-center gap-3 rounded-2xl px-4 py-2.5 transition-all duration-500', on ? 'bg-teal-deep text-white shadow-[var(--shadow-float)]' : 'bg-mint/70 text-teal-deep/80')}>
                <span className="font-display text-xl font-extrabold">{f.level}</span><span><span className="block font-display text-sm font-bold">{f.name}</span><span className={cn('text-xs', on ? 'text-white/75' : 'text-ink/55')}>{f.tagline}</span></span>
              </li>) })}
          </ol>
          <LinkButton to="/explore" size="lg" className="mt-4 w-full sm:mt-6 justify-center sm:w-auto [@media(max-height:800px)]:mt-4"><Layers size={18} /> Buka Hospital Explorer</LinkButton>
        </div>
      </div>
      <div className="relative min-h-0 lg:static">
        {webgl ? (
          <LazyMount rootMargin="500px" className="h-full w-full" fallback={<ViewportSkeleton label="Menyiapkan model 3D…" />}>
            <LazyExplorerCanvas model={hospital} explode={explode} variant="embedded" isolatedFloor={activeFloor?.id ?? null} isolationMode="ghost" showRoute={false} reducedMotion={reduced} autoRotate={!reduced} />
          </LazyMount>
        ) : (
          <div className="grid h-full place-items-center p-6 pt-24"><FloorPlan2D model={hospital} level={(activeFloor?.level ?? 1)} className="max-h-[60vh] w-full max-w-2xl" /></div>
        )}
      </div>
      {/* navigasi tahap (tidak tampil saat reduced-motion: section tidak di-pin) */}
      {!reduced && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex justify-center px-3 lg:left-[clamp(520px,44vw,660px)]">
          <StepControls stepIdx={stepIdx} labels={stepLabels} anchor={anchor} reduced={reduced} />
        </div>
      )}
    </div>
  )
}
export function FacilitiesScene() {
  return <SceneSection id="fasilitas" label="Jelajahi fasilitas — gedung 3D" scrollLength={320}><Inner /></SceneSection>
}
