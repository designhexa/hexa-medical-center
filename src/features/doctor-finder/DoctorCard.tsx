import { Link } from 'react-router-dom'
import { Clock, MapPin, Languages } from 'lucide-react'
import type { Doctor } from '@/types'
import { Portrait } from '@/components/shared/Portrait'
import { LinkButton } from '@/components/ui/button'

export function DoctorCard({ d, today }: { d: Doctor; today?: string }) {
  const availToday = today ? d.days.includes(today) : false
  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-teal/10 bg-white shadow-[var(--shadow-soft)] transition-transform duration-500 hover:-translate-y-1">
      <Link to={`/doctors/${d.id}`} aria-label={`Profil dr. ${d.name}`} className="relative block aspect-[5/4] overflow-hidden">
        <Portrait id={d.id} name={d.name} tone={d.tone} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow">{d.specialty}</p>
        <h3 className="mt-1 text-lg font-bold text-teal-deep"><Link to={`/doctors/${d.id}`}>{d.name}, <span className="font-medium text-ink/60">{d.title}</span></Link></h3>
        <ul className="mt-3 space-y-1.5 text-sm text-ink/70">
          <li className="flex items-center gap-2"><Clock size={14} className="text-teal" aria-hidden />{d.days.length > 4 ? `${d.days[0]}–${d.days[d.days.length - 1]}` : d.days.join(', ')} · {d.hours}</li>
          <li className="flex items-center gap-2"><MapPin size={14} className="text-teal" aria-hidden />{d.room}</li>
          <li className="flex items-center gap-2"><Languages size={14} className="text-teal" aria-hidden />{d.languages.join(', ')}</li>
        </ul>
        {today && <p className={`mt-3 text-xs font-semibold ${availToday ? 'text-teal' : 'text-ink/45'}`}>{availToday ? `● Praktik hari ini (${today})` : `Tidak praktik hari ini (${today})`}</p>}
        <div className="mt-auto flex gap-2 pt-5">
          <LinkButton to={`/appointment?doctor=${d.id}`} size="sm" className="flex-1">Buat Janji Temu</LinkButton>
          <LinkButton to={`/doctors/${d.id}`} size="sm" variant="ghost">Profil</LinkButton>
        </div>
      </div>
    </article>
  )
}
