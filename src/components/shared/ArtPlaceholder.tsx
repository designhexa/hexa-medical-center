import { useId, useState } from 'react'
import { cn } from '@/utils/cn'

export type ArtKind = 'exterior' | 'lobby' | 'room' | 'garden' | 'waiting' | 'lab' | 'scanner'
const sky: Record<ArtKind, [string, string]> = {
  exterior: ['#e8f3ef', '#f8f8f2'], lobby: ['#d9ebe3', '#f4f6ef'], room: ['#e8f3ef', '#f1f4ec'],
  garden: ['#cfe6dd', '#f1f6e9'], waiting: ['#e4efe9', '#f8f8f2'], lab: ['#dbe9ee', '#eef4f2'], scanner: ['#cfe1e2', '#e8f1ef'],
}
/**
 * Placeholder ilustratif (SVG) yang konsisten dengan palet brand — pengganti foto sampai aset asli tersedia.
 * Lihat src/data/assetManifest.ts untuk nama file & prompt pembuatan aset.
 */
export function ArtPlaceholder({ kind, file, className, label }: { kind: ArtKind; file?: string; className?: string; label?: string }) {
  const id = useId().replace(/:/g, '')
  const [a, b] = sky[kind]
  const [failed, setFailed] = useState(false)
  const src = file ? `/images/${file.replace(/\.(jpe?g|png|webp)$/i, '.svg')}` : undefined
  const useImg = !!src && !failed
  return (
    <figure className={cn('relative m-0 overflow-hidden bg-mint', className)} aria-label={label}>
      {useImg && <img src={src} alt={label ?? `Ilustrasi ${kind}`} loading="lazy" decoding="async" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />}
      {!useImg && <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label={label ?? `Ilustrasi ${kind}`}>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
          <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8d5c5" /><stop offset="1" stopColor="#8fb8a4" /></linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#g${id})`} />
        <Scene kind={kind} id={id} />
      </svg>}
      {file && !useImg && <figcaption className="absolute bottom-2 left-2 rounded-full bg-white/80 px-2.5 py-0.5 font-mono text-[10px] text-teal-deep/70 backdrop-blur">placeholder · {file}</figcaption>}
    </figure>
  )
}
const Tree = ({ x, y, s = 1, c = '#5d8f7e' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-2" y="-14" width="4" height="16" fill="#8a6f55" /><circle cx="0" cy="-26" r="14" fill={c} /><circle cx="-9" cy="-18" r="9" fill={c} opacity=".85" /><circle cx="9" cy="-18" r="9" fill={c} opacity=".85" /></g>
)
function Scene({ kind, id }: { kind: ArtKind; id: string }) {
  switch (kind) {
    case 'exterior': return (<g><circle cx="320" cy="60" r="28" fill="#fff" opacity=".8" /><rect y="230" width="400" height="70" fill="#9fc3af" />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={70} y={70 + i * 38} width="260" height="8" fill="#fff" /><rect x={76} y={78 + i * 38} width="248" height="30" fill="#103f43" opacity=".85" />{Array.from({ length: 14 }).map((_, j) => <rect key={j} x={82 + j * 17.5} y={78 + i * 38} width="2.5" height="30" fill="#c9a679" />)}</g>)}<rect x="150" y="196" width="100" height="10" fill="#fff" /><rect x="170" y="206" width="60" height="24" fill="#e8f3ef" /><Tree x={40} y={240} s={1.3} /><Tree x={360} y={244} s={1.5} /><Tree x={100} y={250} /></g>)
    case 'lobby': return (<g><path d="M0 220 L400 220 L400 300 L0 300Z" fill="#d8e4dc" /><path d="M60 0 L340 0 L400 80 L400 220 L0 220 L0 80Z" fill="#f8f8f2" opacity=".7" />{[90, 150, 210, 270, 330].map((x) => <rect key={x} x={x - 3} y="30" width="6" height="190" fill="#c9a679" opacity=".6" />)}<rect x="120" y="170" width="160" height="40" rx="6" fill="#103f43" /><rect x="120" y="162" width="160" height="10" rx="4" fill="#fff" /><rect x="160" y="60" width="80" height="30" rx="4" fill="#087f83" /><Tree x={50} y={222} s={1.3} /><Tree x={350} y={222} s={1.3} /><ellipse cx="200" cy="262" rx="130" ry="10" fill="#fff" opacity=".35" /></g>)
    case 'room': return (<g><rect y="215" width="400" height="85" fill="#d8e4dc" /><rect x="260" y="50" width="110" height="110" rx="6" fill="#cfe6f0" /><path d="M265 140 L365 70 M265 100 L365 55" stroke="#fff" strokeWidth="2" opacity=".7" /><rect x="60" y="150" width="140" height="60" rx="10" fill="#fff" /><rect x="60" y="150" width="140" height="22" rx="10" fill="#087f83" /><rect x="70" y="140" width="40" height="16" rx="8" fill="#fff" stroke="#b8d5c5" /><rect x="225" y="175" width="60" height="35" rx="8" fill="#5d8f7e" /><rect x="52" y="60" width="90" height="48" rx="4" fill="#172b30" /></g>)
    case 'garden': return (<g><circle cx="80" cy="60" r="30" fill="#fff" opacity=".8" /><path d="M0 200 Q100 170 200 200 T400 190 V300 H0Z" fill="#9fcf9a" /><path d="M150 300 Q200 230 260 200" stroke="#f8f8f2" strokeWidth="18" fill="none" strokeLinecap="round" /><Tree x={60} y={210} s={1.8} c="#4a7d6c" /><Tree x={330} y={205} s={2} c="#5d8f7e" /><Tree x={250} y={190} s={1.2} c="#6fa88a" /><rect x="120" y="226" width="50" height="8" rx="3" fill="#8a6f55" /></g>)
    case 'waiting': return (<g><rect y="225" width="400" height="75" fill="#d8e4dc" />{[60, 140, 220].map((x) => <g key={x}><rect x={x} y="185" width="60" height="30" rx="8" fill="#087f83" /><rect x={x} y="168" width="60" height="22" rx="8" fill="#0b6b6e" /></g>)}<rect x="270" y="60" width="90" height="56" rx="6" fill="#103f43" /><rect x="280" y="72" width="40" height="8" fill="#b8d5c5" /><rect x="280" y="88" width="60" height="8" fill="#087f83" /><Tree x={355} y={225} s={1.2} /></g>)
    case 'lab': return (<g><rect y="225" width="400" height="75" fill="#d6e2e4" /><rect x="40" y="150" width="320" height="14" rx="4" fill="#fff" /><rect x="50" y="164" width="300" height="60" fill="#103f43" opacity=".85" />{[80, 130, 180, 230, 280].map((x, i) => <g key={x}><rect x={x} y={118 + (i % 2) * 6} width="14" height="32" rx="3" fill={i % 2 ? '#087f83' : '#b8d5c5'} /><rect x={x + 2} y={110 + (i % 2) * 6} width="10" height="10" rx="2" fill="#fff" /></g>)}</g>)
    case 'scanner': return (<g><rect y="235" width="400" height="65" fill="#cfdede" /><rect x="110" y="70" width="180" height="160" rx="70" fill="#fff" /><circle cx="200" cy="150" r="52" fill="#103f43" /><circle cx="200" cy="150" r="40" fill="#0b2e31" /><rect x="40" y="170" width="200" height="14" rx="6" fill="#b8d5c5" /><circle cx="200" cy="150" r="46" fill="none" stroke="#087f83" strokeWidth="2" opacity=".7" /></g>)
    default: return <rect width="400" height="300" fill={`url(#f${id})`} />
  }
}
