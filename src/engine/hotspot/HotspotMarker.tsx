import { HtmlOverlay as Html } from './HtmlOverlay'
import { useState } from 'react'
import type { Hotspot } from './types'

interface Props {
  hotspot: Hotspot
  active?: boolean
  onSelect: (h: Hotspot) => void
  index?: number
}
/** Penanda hotspot 3D (HTML overlay), dapat difokuskan via keyboard. */
export function HotspotMarker({ hotspot, active, onSelect, index }: Props) {
  const [hover, setHover] = useState(false)
  return (
    <Html position={hotspot.position} center zIndexRange={[20, 0]} distanceFactor={undefined} style={{ pointerEvents: 'none' }}>
      <div className="relative" style={{ pointerEvents: 'auto' }}>
        <button
          type="button"
          aria-label={`Hotspot: ${hotspot.label}`}
          aria-pressed={!!active}
          onClick={() => onSelect(hotspot)}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          className={`relative grid h-8 w-8 place-items-center rounded-full border text-[11px] font-bold transition-all duration-300 ${active ? 'scale-110 border-white bg-teal text-white' : 'border-white/80 bg-white/90 text-teal-deep hover:scale-110'} shadow-[0_6px_18px_rgba(16,63,67,.35)]`}
        >
          {!active && <span className="absolute inset-0 rounded-full border border-white/70" style={{ animation: 'pulse-ring 2.4s ease-out infinite' }} />}
          {index !== undefined ? index + 1 : '+'}
        </button>
        {(hover || active) && (
          <span className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-teal-deep px-3 py-1 text-xs font-semibold text-white shadow-lg">
            {hotspot.label}
          </span>
        )}
      </div>
    </Html>
  )
}
