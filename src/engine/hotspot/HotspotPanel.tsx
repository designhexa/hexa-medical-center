import { X } from 'lucide-react'
import type { Hotspot } from './types'
/** Panel detail hotspot (sisi non-3D, aksesibel). */
export function HotspotPanel({ hotspot, onClose }: { hotspot: Hotspot; onClose: () => void }) {
  return (
    <div role="region" aria-live="polite" aria-label={`Detail ${hotspot.label}`} className="rounded-2xl border border-teal/15 bg-white p-5 shadow-[var(--shadow-float)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          {hotspot.tag && <p className="eyebrow mb-1">{hotspot.tag}</p>}
          <h3 className="text-lg font-bold text-teal-deep">{hotspot.title}</h3>
        </div>
        <button onClick={onClose} aria-label="Tutup detail" className="rounded-full p-1.5 text-ink/60 hover:bg-mint"><X size={16} /></button>
      </div>
      <p className="mt-2 text-sm text-ink/75">{hotspot.description}</p>
    </div>
  )
}
