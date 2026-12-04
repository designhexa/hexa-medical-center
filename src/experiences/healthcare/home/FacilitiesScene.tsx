import { useState } from 'react'
import { useMotionValueEvent, useTransform } from 'framer-motion'
import { Layers } from 'lucide-react'
import { SceneSection, useSceneProgress, LazyMount } from '@/engine/scene'
import { LazyExplorerCanvas } from '@/engine/explorer/LazyExplorerCanvas'
import { FloorPlan2D } from '@/engine/explorer'
import { hospital } from '@/data/hospital'
import { LinkButton } from '@/components/ui/button'
import { ViewportSkeleton } from '@/components/shared/Skeleton'
import { useReducedMotion } from '@/engine/motion'
import { supportsWebGL } from '@/utils/webgl'
import { cn } from '@/utils/cn'

function Inner() {
  const p = useSceneProgress()
  const reduced = useReducedMotion()
  const explode = useTransform(p, [0.12, 0.55], [0, 1])
  const [stage, setStage] = useState(reduced ? -1 : -1)
  const [webgl] = useState(() => supportsWebGL())
  useMotionValueEvent(p, 'change', (v) => setStage(v < 0.62 ? -1 : Math.min(3, Math.floor(((v - 0.62) / 0.38) * 4))))
  const floors = [...hospital.floors].reverse()
  const activeFloor = stage >= 0 ? hospital.floors[stage] : null
  // mobile: kartu narasi di atas, model 3D mengisi ruang di bawahnya agar tidak tertutup
  return (
    <div className="relative grid h-full min-h-[680px] grid-rows-[auto_minmax(0,1fr)] bg-gradient-to-b from-[#dcebe4] via-[#eaf3ee] to-[#f8f8f2] lg:grid-cols-[clamp(520px,44vw,660px)_1fr] lg:grid-rows-1">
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
    </div>
  )
}
export function FacilitiesScene() {
  return <SceneSection id="fasilitas" label="Jelajahi fasilitas — gedung 3D" scrollLength={320}><Inner /></SceneSection>
}
