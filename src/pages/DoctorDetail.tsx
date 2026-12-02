import { useParams } from 'react-router-dom'
import { Clock, MapPin, Languages, Award } from 'lucide-react'
import { doctors } from '@/data/doctors'
import { DAYS } from '@/utils/format'
import { Portrait } from '@/components/shared/Portrait'
import { LinkButton } from '@/components/ui/button'
import { Disclaimer } from '@/components/shared/Section'
import { Badge } from '@/components/ui/badge'
import { usePageMeta } from '@/hooks/usePageMeta'
import NotFound from './NotFound'

export default function DoctorDetail() {
  const { id } = useParams()
  const d = doctors.byId(id ?? '')
  usePageMeta(d ? `${d.name}, ${d.title}` : 'Dokter', d?.bio)
  if (!d) return <NotFound />
  return (
    <>
      <header className="bg-teal-deep pb-14 pt-32 text-white on-dark md:pt-40"><div className="container-x grid items-end gap-10 md:grid-cols-[320px_1fr]">
        <Portrait id={d.id} name={d.name} tone={d.tone} className="aspect-[4/5] w-full max-w-xs rounded-[var(--radius-card)] border border-white/10" />
        <div><Badge tone="outline" className="!border-white/30 !text-white">Profil demonstrasi</Badge><p className="eyebrow mt-5">{d.specialty}</p><h1 className="display-lg mt-2">{d.name}, <span className="text-sage">{d.title}</span></h1><p className="mt-5 max-w-xl text-lg text-white/75">{d.bio}</p>
          <div className="mt-7 flex flex-wrap gap-3"><LinkButton to={`/appointment?doctor=${d.id}`} variant="light" size="lg">Buat Janji Temu</LinkButton><LinkButton to={`/services/${d.specialtyId}`} variant="glass" size="lg">Lihat layanan</LinkButton></div></div></div></header>
      <div className="container-x grid gap-8 py-14 md:grid-cols-2 md:py-20">
        <section className="rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-soft)]"><h2 className="display-md mb-5 text-teal-deep">Jadwal praktik (demo)</h2>
          <ul className="divide-y divide-teal/10">{DAYS.map((day) => { const on = d.days.includes(day); return <li key={day} className="flex justify-between py-2.5 text-sm"><span className={on ? 'font-semibold text-teal-deep' : 'text-ink/35'}>{day}</span><span className={on ? 'text-ink/75' : 'text-ink/35'}>{on ? d.hours : 'Tidak praktik'}</span></li> })}</ul></section>
        <section className="space-y-6 rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-soft)]"><h2 className="display-md text-teal-deep">Detail</h2>
          <ul className="space-y-3 text-ink/75"><li className="flex gap-3"><MapPin size={18} className="mt-0.5 text-teal" aria-hidden />{d.room}</li><li className="flex gap-3"><Award size={18} className="mt-0.5 text-teal" aria-hidden />Pengalaman {d.experience} tahun (data fiktif)</li><li className="flex gap-3"><Languages size={18} className="mt-0.5 text-teal" aria-hidden />{d.languages.join(', ')}</li><li className="flex gap-3"><Clock size={18} className="mt-0.5 text-teal" aria-hidden />Slot contoh: {d.slotsDemo.join(' · ')}</li></ul>
          <div><h3 className="mb-2 font-display font-bold text-teal-deep">Detail layanan</h3><ul className="flex flex-wrap gap-2">{d.services.map((s) => <li key={s}><Badge>{s}</Badge></li>)}</ul></div></section>
        <div className="md:col-span-2"><Disclaimer>Profil, jadwal, dan foto ilustratif ini adalah data demonstrasi dan bukan tenaga medis nyata.</Disclaimer></div>
      </div>
    </>
  )
}
