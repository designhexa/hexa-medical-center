import { useState } from 'react'
import { cn } from '@/utils/cn'
const EXTS = ['webp', 'png', 'jpg', 'jpeg', 'svg'] as const
/** Avatar dokter ilustratif (data demonstrasi) — bukan foto asli. */
export function Portrait({ name, tone, className, id }: { name: string; tone: string; className?: string; id?: string }) {
  const [i, setI] = useState(0)
  const srcs = id ? EXTS.map((e) => `/images/doctors/${id}.${e}`) : []
  const failed = i >= srcs.length
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('')
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: `linear-gradient(160deg, #e8f3ef, ${tone}22)` }} role="img" aria-label={`Ilustrasi profil ${name} (data demonstrasi)`}>
      {id && !failed && <img key={srcs[i]} src={srcs[i]} alt="" loading="lazy" decoding="async" onError={() => setI(i + 1)} className={cn('absolute inset-0 h-full w-full object-cover', srcs[i].endsWith('.svg') ? 'object-bottom' : 'object-top')} />}
      {(!id || failed) && <svg viewBox="0 0 200 250" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d="M-10 260 C10 190 60 175 100 175 C140 175 190 190 210 260Z" fill={tone} />
        <path d="M78 176 L100 215 L122 176 Z" fill="#fff" />
        <rect x="88" y="140" width="24" height="40" rx="10" fill="#e6c9ae" />
        <ellipse cx="100" cy="112" rx="34" ry="40" fill="#efd3ba" />
        <path d="M64 108 C60 66 140 62 136 108 C128 88 76 86 64 108Z" fill="#2a2d2e" opacity=".85" />
      </svg>}
      {(!id || failed || srcs[i].endsWith('.svg')) && <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2 py-0.5 font-display text-[10px] font-bold tracking-wider text-teal-deep">{initials}</span>}
    </div>
  )
}
