import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Stethoscope, Users } from 'lucide-react'
import { bodyRegions } from '@/data/body'
import { LinkButton } from '@/components/ui/button'
import { Disclaimer } from '@/components/shared/Section'
import { cn } from '@/utils/cn'
import { useReducedMotion } from '@/engine/motion'

type Shape = { d?: string; ellipse?: [number, number, number, number]; circle?: [number, number, number]; line?: boolean }
const shapes: Record<string, Shape[]> = {
  head: [{ ellipse: [150, 60, 36, 44] }],
  eyes: [{ ellipse: [136, 58, 8, 5] }, { ellipse: [164, 58, 8, 5] }],
  mouth: [{ d: 'M136 82 Q150 94 164 82 Q150 88 136 82Z' }],
  heart: [{ d: 'M168 196 C146 180 146 160 160 160 C166 160 168 166 168 166 C168 166 172 158 180 160 C194 164 190 184 168 196Z' }],
  lungs: [{ d: 'M142 138 C122 138 108 170 110 208 C112 222 132 224 140 212 C144 190 144 160 142 138Z' }, { d: 'M158 138 C178 138 192 170 190 208 C188 222 168 224 160 212 C156 190 156 160 158 138Z' }],
  digestive: [{ d: 'M126 232 C126 222 174 222 174 232 C180 256 176 288 150 296 C124 288 120 256 126 232Z' }],
  kidney: [{ d: 'M112 222 C102 222 100 244 112 250 C122 252 122 238 118 232 C116 226 118 222 112 222Z' }, { d: 'M188 222 C198 222 200 244 188 250 C178 252 178 238 182 232 C184 226 182 222 188 222Z' }],
  bones: [{ circle: [96, 128, 9] }, { circle: [204, 128, 9] }, { circle: [66, 224, 8] }, { circle: [234, 224, 8] }, { circle: [128, 330, 10] }, { circle: [172, 330, 10] }, { circle: [122, 470, 10] }, { circle: [178, 470, 10] }],
  nerves: [{ d: 'M150 100 L150 330', line: true }, { d: 'M150 130 C120 134 96 134 70 214', line: true }, { d: 'M150 130 C180 134 204 134 230 214', line: true }, { d: 'M150 330 C140 400 130 440 124 560', line: true }, { d: 'M150 330 C160 400 170 440 176 560', line: true }],
}
const order = ['nerves', 'bones', 'kidney', 'lungs', 'heart', 'digestive', 'head', 'eyes', 'mouth']

export function BodyExplorer() {
  const [sel, setSel] = useState<string>('heart')
  const [hov, setHov] = useState<string | null>(null)
  const reduced = useReducedMotion()
  const region = bodyRegions.find((r) => r.id === sel)!
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-b from-[#e3f0ea] to-[#f4f6ef] p-4 shadow-[var(--shadow-soft)] sm:p-8">
        <svg viewBox="0 0 300 620" className="mx-auto max-h-[72vh] w-full" role="group" aria-label="Ilustrasi tubuh manusia interaktif. Pilih area untuk melihat layanan terkait.">
          {/* siluet */}
          <g fill="#f8f8f2" stroke="#b8d5c5" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
            <ellipse cx="150" cy="60" rx="36" ry="44" />
            <rect x="138" y="96" width="24" height="26" rx="8" />
            <path d="M96 124 C96 117 112 116 138 118 L162 118 C188 116 204 117 204 124 L210 262 C212 296 200 314 196 332 L104 332 C100 314 88 296 90 262Z" />
            <path d="M92 130 L64 228 L56 318" fill="none" strokeWidth="28" stroke="#f8f8f2" />
            <path d="M208 130 L236 228 L244 318" fill="none" strokeWidth="28" stroke="#f8f8f2" />
            <path d="M128 336 L122 470 L118 596" fill="none" strokeWidth="44" stroke="#f8f8f2" />
            <path d="M172 336 L178 470 L182 596" fill="none" strokeWidth="44" stroke="#f8f8f2" />
          </g>
          {/* garis siluet luar untuk definisi */}
          <g fill="none" stroke="#b8d5c5" strokeWidth="2" opacity=".0" />
          {order.map((k) => {
            const id = k
            const active = sel === id, hover = hov === id
            const isLine = k === 'nerves'
            return (
              <g key={k} role="button" tabIndex={0} aria-label={bodyRegions.find((r) => r.id === id)?.name} aria-pressed={active}
                onClick={() => setSel(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(id) } }}
                onPointerEnter={() => setHov(id)} onPointerLeave={() => setHov(null)} onFocus={() => setHov(id)} onBlur={() => setHov(null)}
                style={{ cursor: 'pointer', outline: 'none' }} className="[&:focus-visible_*]:stroke-[#103f43]">
                {shapes[k].map((s, i) => {
                  const common = { fill: isLine ? 'none' : active ? '#087f83' : hover ? '#5fb3b3' : k === 'head' ? 'transparent' : '#b8d5c5', fillOpacity: active ? 0.95 : hover ? 0.8 : k === 'head' ? 0 : 0.7, stroke: active ? '#103f43' : isLine ? (hover ? '#087f83' : '#8fb8a4') : '#7aa592', strokeWidth: isLine ? (active ? 4 : 2.5) : 1.4, strokeDasharray: isLine && !active ? '4 5' : undefined, style: { transition: 'all .3s' } } as const
                  const hit = isLine ? <path key={`h${i}`} d={s.d} fill="none" stroke="transparent" strokeWidth="18" /> : null
                  if (s.ellipse) return <ellipse key={i} cx={s.ellipse[0]} cy={s.ellipse[1]} rx={s.ellipse[2]} ry={s.ellipse[3]} {...common} fill={k === 'head' ? (active ? '#087f83' : hover ? '#5fb3b3' : 'transparent') : common.fill} fillOpacity={k === 'head' ? (active ? 0.18 : hover ? 0.2 : 0) : common.fillOpacity} />
                  if (s.circle) return <circle key={i} cx={s.circle[0]} cy={s.circle[1]} r={s.circle[2]} {...common} />
                  return <g key={i}>{hit}<path d={s.d} {...common} /></g>
                })}
              </g>
            )
          })}
          {/* penanda */}
          {hov && <text x="150" y="612" textAnchor="middle" fontSize="14" fontWeight="700" fill="#103f43" fontFamily="Manrope Variable, sans-serif">{bodyRegions.find((r) => r.id === hov)?.name}</text>}
        </svg>
        <p className="mt-2 text-center text-xs text-ink/55">Ilustrasi sederhana untuk navigasi layanan — bukan model anatomi medis.</p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih area tubuh">
          {bodyRegions.map((r) => <button key={r.id} onClick={() => setSel(r.id)} aria-pressed={sel === r.id} className={cn('rounded-full px-3.5 py-1.5 text-sm font-semibold transition', sel === r.id ? 'bg-teal-deep text-white' : 'bg-white text-teal-deep hover:bg-mint')}>{r.name}</button>)}
        </div>
        <AnimatePresence mode="wait">
          <motion.article key={region.id} initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-soft)]" aria-live="polite">
            <p className="eyebrow">Area terpilih</p>
            <h2 className="display-md mt-2 text-teal-deep">{region.name}</h2>
            <p className="mt-3 text-ink/75">{region.summary}</p>
            <h3 className="mt-6 flex items-center gap-2 font-display text-sm font-bold text-teal-deep"><Stethoscope size={16} aria-hidden /> Layanan terkait</h3>
            <ul className="mt-2 flex flex-wrap gap-2">{region.services.map((s) => <li key={s} className="rounded-full bg-mint px-3 py-1 text-sm text-teal-deep">{s}</li>)}</ul>
            <h3 className="mt-5 flex items-center gap-2 font-display text-sm font-bold text-teal-deep"><Users size={16} aria-hidden /> Spesialisasi dokter terkait</h3>
            <ul className="mt-2 flex flex-wrap gap-2">{region.specialists.map((s) => <li key={s} className="rounded-full border border-teal/15 px-3 py-1 text-sm">{s}</li>)}</ul>
            <div className="mt-7 flex flex-wrap gap-2">
              <LinkButton to={`/services/${region.serviceSlug}`} variant="dark">Halaman layanan <ArrowRight size={16} /></LinkButton>
              <LinkButton to={`/doctors?spec=${region.specialtyId}`} variant="ghost">Cari dokter</LinkButton>
            </div>
          </motion.article>
        </AnimatePresence>
        <Disclaimer>Fitur ini hanya untuk navigasi layanan dan edukasi umum. Ia bukan alat diagnosis, tidak memberi rekomendasi pengobatan, dan tidak menilai kondisi medis Anda. Untuk keluhan kesehatan, hubungi tenaga kesehatan. Dalam keadaan darurat, hubungi <Link to="/contact" className="font-semibold underline">IGD</Link>.</Disclaimer>
      </div>
    </div>
  )
}
