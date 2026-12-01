import { Link } from 'react-router-dom'
import { Clock, MapPin, Route, X, ArrowRight } from 'lucide-react'
import { hospital, categoryMeta } from '@/data/hospital'
import { describeRoute } from '@/engine/explorer'
import { LinkButton } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function RoomDetail({ roomId, onClose }: { roomId: string; onClose: () => void }) {
  const r = hospital.roomById(roomId)
  if (!r) return null
  const floor = hospital.floors.find((f) => f.id === r.floorId)!
  const steps = describeRoute(hospital, r.id)
  const cat = categoryMeta[r.category]
  return (
    <article aria-live="polite" aria-label={`Detail ${r.name}`} className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Badge className="mb-3"><span className="h-2 w-2 rounded-full" style={{ background: cat.color }} />{cat.label}</Badge>
          <h2 className="display-md text-teal-deep">{r.name}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/60"><MapPin size={14} aria-hidden />{floor.name} · {floor.tagline}</p>
        </div>
        <button onClick={onClose} aria-label="Tutup detail ruangan" className="rounded-full p-2 text-ink/60 hover:bg-mint"><X size={18} /></button>
      </div>
      <p className="text-[0.95rem] text-ink/75">{r.description}</p>
      {r.hours && <p className="flex items-center gap-2 text-sm font-semibold text-teal-deep"><Clock size={15} aria-hidden /> {r.hours} <span className="font-normal text-ink/50">(demo)</span></p>}
      {r.highlights && <ul className="flex flex-wrap gap-2">{r.highlights.map((h) => <li key={h}><Badge tone="outline">{h}</Badge></li>)}</ul>}
      <div className="rounded-2xl bg-mint/70 p-4">
        <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold text-teal-deep"><Route size={15} aria-hidden /> Rute ilustratif dari pintu masuk</h3>
        <ol className="space-y-2 text-sm text-ink/75">
          {steps.map((s, i) => <li key={i} className="flex gap-3"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal text-[11px] font-bold text-white">{i + 1}</span>{s}</li>)}
        </ol>
      </div>
      <div className="flex flex-wrap gap-2">
        {r.serviceSlug && r.serviceSlug !== 'igd' && <LinkButton to={`/services/${r.serviceSlug}`} variant="dark" size="sm">Lihat layanan <ArrowRight size={14} /></LinkButton>}
        {r.serviceSlug === 'igd' && <Link to="/facilities/igd" className="inline-flex h-9 items-center rounded-full bg-alert px-4 text-sm font-semibold text-white">Info IGD</Link>}
        {r.category === 'clinic' && <LinkButton to="/doctors" variant="ghost" size="sm">Cari dokter</LinkButton>}
        <LinkButton to="/appointment" variant="ghost" size="sm">Buat Janji Temu</LinkButton>
      </div>
    </article>
  )
}
