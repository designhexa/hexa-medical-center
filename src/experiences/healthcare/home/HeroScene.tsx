import { motion, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion'
import { ArrowRight, Clock, Siren, ChevronsDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { HeroLayers } from './art'
import { LinkButton } from '@/components/ui/button'
import { MaskReveal, Reveal, useReducedMotion } from '@/engine/motion'
import { EMERGENCY } from '@/data/facilities'

function useLayer(sx: ReturnType<typeof useSpring>, sy: ReturnType<typeof useSpring>, scrollY: ReturnType<typeof useScroll>['scrollY'], kx: number, ky: number, ks: number) {
  const x = useTransform(sx, (v) => v * kx)
  const y = useTransform([sy, scrollY], ([a, b]: number[]) => a * ky + b * ks)
  return { x, y }
}

/** Scene 01 — First Impression: hero sinematik dengan kamera perlahan mendekat + parallax pointer/scroll. */
export function HeroScene() {
  const reduced = useReducedMotion()
  const px = useMotionValue(0), py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 40, damping: 22 }), sy = useSpring(py, { stiffness: 40, damping: 22 })
  const { scrollY } = useScroll()
  const sky = useLayer(sx, sy, scrollY, -6, -3, 0.06)
  const hills = useLayer(sx, sy, scrollY, -12, -5, 0.12)
  const building = useLayer(sx, sy, scrollY, -20, -8, 0.2)
  const fore = useLayer(sx, sy, scrollY, -40, -14, 0.36)
  const wrap = (l: typeof sky) => (c: ReactNode) => <motion.g style={reduced ? undefined : l}>{c}</motion.g>
  const [imgFailed, setImgFailed] = useState(false)
  const photo = useLayer(sx, sy, scrollY, -14, -6, 0.14)
  const copy = useTransform(scrollY, [0, 500], [0, -60])
  const copyOpacity = useTransform(scrollY, [0, 420], [1, 0])

  return (
    <section id="hero" aria-label="Pembuka" className="relative isolate min-h-[640px] overflow-hidden bg-teal-deep on-dark" style={{ height: '100svh' }}
      onPointerMove={(e) => { if (reduced) return; px.set((e.clientX / window.innerWidth - 0.5) * 2); py.set((e.clientY / window.innerHeight - 0.5) * 2) }}>
      <div className="camera-push absolute inset-0">
        {imgFailed ? (
          <HeroLayers layers={{ sky: wrap(sky), hills: wrap(hills), building: wrap(building), fore: wrap(fore) }} />
        ) : (
          <picture>
            <source srcSet="/images/hero-render.webp" type="image/webp" />
            <motion.img src="/images/hero-render.png" alt="Render 3D gedung HEXA Medical Center bergaya arsitektur tropis" fetchPriority="high" decoding="async" onError={() => setImgFailed(true)}
              className="absolute -inset-[2%] h-[104%] w-[104%] max-w-none object-cover object-[72%_55%] md:object-center" style={reduced ? undefined : photo} />
          </picture>
        )}
      </div>
      {/* overlay keterbacaan: gradien kiri→kanan (teks) + vignette atas/bawah */}
      <div aria-hidden className="absolute inset-0 bg-[#0a2d31]/45 md:bg-transparent" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#082629]/95 via-[#0a2d31]/70 to-[#0a2d31]/5 md:via-[#0a2d31]/55" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#082629]/80 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0a2d31]/70 to-transparent" />

      <motion.div style={reduced ? undefined : { y: copy, opacity: copyOpacity }} className="container-x relative flex h-full flex-col justify-center pb-24 pt-28">
        <Reveal><p className="eyebrow mb-5">Explore. Understand. Prepare.</p></Reveal>
        <h1 className="display-hero max-w-4xl text-white [text-shadow:0_2px_30px_rgba(4,24,27,.55)]">
          <MaskReveal trigger="mount" lines={['Pelayanan Kesehatan,', 'dalam Pengalaman', 'yang Berbeda.']} />
        </h1>
        <Reveal delay={0.5}><p className="mt-6 max-w-xl text-base text-white/90 [text-shadow:0_1px_18px_rgba(4,24,27,.6)] md:text-lg">Kenali fasilitas, temukan layanan, dan persiapkan perjalanan kesehatan Anda dalam satu pengalaman digital yang interaktif.</p></Reveal>
        <Reveal delay={0.7}>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton to="/explore" size="lg" variant="light">Jelajahi Rumah Sakit <ArrowRight size={18} /></LinkButton>
            <LinkButton to="/doctors" size="lg" variant="glass">Temukan Dokter</LinkButton>
          </div>
          <a href="#layanan" className="mt-5 inline-flex items-center gap-2 text-sm text-white/70 underline-offset-4 hover:text-white hover:underline">Lewati pengalaman sinematik <ChevronsDown size={14} aria-hidden /></a>
        </Reveal>
      </motion.div>

      {/* panel informasi mengambang */}
      <Reveal delay={0.9} className="absolute bottom-6 right-4 z-10 hidden w-[19rem] md:block lg:right-10">
        <aside aria-label="Informasi cepat" className="glass-dark float-y rounded-3xl p-5 text-white">
          <p className="eyebrow mb-3">Informasi cepat · demo</p>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-3"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-alert"><Siren size={15} aria-hidden /></span><span><strong className="block font-display">IGD siaga 24 jam</strong><span className="text-white/70">Hubungi {EMERGENCY.number} (nomor contoh)</span></span></li>
            <li className="flex items-start gap-3"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15"><Clock size={15} aria-hidden /></span><span><strong className="block font-display">Poliklinik</strong><span className="text-white/70">Senin–Sabtu · 08.00–17.00</span></span></li>
          </ul>
        </aside>
      </Reveal>

      <div aria-hidden className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/60 md:flex">
        Scroll<span className="relative h-10 w-px overflow-hidden bg-white/20"><span className="absolute inset-x-0 h-4 bg-white" style={{ animation: 'scroll-cue 2.2s ease-in-out infinite' }} /></span>
      </div>
    </section>
  )
}
