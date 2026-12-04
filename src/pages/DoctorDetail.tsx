import { Link, useParams } from 'react-router-dom'
import { Clock, MapPin, Languages, Award, ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react'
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
  const list = doctors.all
  const idx = list.findIndex((x) => x.id === d.id)
  const prev = list[(idx - 1 + list.length) % list.length]
  const next = list[(idx + 1) % list.length]
  return (
    <>
      <header className="bg-teal-deep pb-14 pt-28 text-white on-dark md:pt-32">
        <nav aria-label="Navigasi profil dokter" className="container-x mb-8 flex items-center justify-between gap-3">
          <Link to="/doctors" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 transition hover:bg-white/10"><LayoutGrid size={15} aria-hidden /> Semua dokter</Link>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-white/55 sm:inline">{idx + 1} / {list.length}</span>
            <Link to={`/doctors/${prev.id}`} aria-label={`Dokter sebelumnya: ${prev.name}`} title={prev.name} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white transition hover:bg-white/10"><ArrowLeft size={17} aria-hidden /></Link>
            <Link to={`/doctors/${next.id}`} aria-label={`Dokter berikutnya: ${next.name}`} title={next.name} className="grid h-10 w-10 place-items-center rounded-full bg-white text-teal-deep transition hover:bg-sage"><ArrowRight size={17} aria-hidden /></Link>
          </div>
        </nav>
        <div className="container-x grid items-end gap-10 md:grid-cols-[360px_1fr]">
        <Portrait id={d.id} name={d.name} tone={d.tone} className="aspect-square w-full max-w-[360px] rounded-[var(--radius-card)] border border-white/10" />
        <div><p className="eyebrow">{d.specialty}</p><h1 className="display-lg mt-2">{d.name}, <span className="text-sage">{d.title}</span></h1><p className="mt-5 max-w-xl text-lg text-white/75">{d.bio}</p>
          <div className="mt-7 flex flex-wrap gap-3"><LinkButton to={`/appointment?doctor=${d.id}`} variant="light" size="lg">Buat Janji Temu</LinkButton><LinkButton to={`/services/${d.specialtyId}`} variant="glass" size="lg">Lihat layanan</LinkButton></div></div></div></header>
      <div className="container-x grid gap-8 py-14 md:grid-cols-2 md:py-20">
        <section className="rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-soft)]"><h2 className="display-md mb-5 text-teal-deep">Jadwal praktik</h2>
          <ul className="divide-y divide-teal/10">{DAYS.map((day) => { const on = d.days.includes(day); return <li key={day} className="flex justify-between py-2.5 text-sm"><span className={on ? 'font-semibold text-teal-deep' : 'text-ink/35'}>{day}</span><span className={on ? 'text-ink/75' : 'text-ink/35'}>{on ? d.hours : 'Tidak praktik'}</span></li> })}</ul></section>
        <section className="space-y-6 rounded-[var(--radius-card)] bg-white p-7 shadow-[var(--shadow-soft)]"><h2 className="display-md text-teal-deep">Detail</h2>
          <ul className="space-y-3 text-ink/75"><li className="flex gap-3"><MapPin size={18} className="mt-0.5 text-teal" aria-hidden />{d.room}</li><li className="flex gap-3"><Award size={18} className="mt-0.5 text-teal" aria-hidden />Pengalaman {d.experience} tahun</li><li className="flex gap-3"><Languages size={18} className="mt-0.5 text-teal" aria-hidden />{d.languages.join(', ')}</li><li className="flex gap-3"><Clock size={18} className="mt-0.5 text-teal" aria-hidden />Jam praktik: {d.slotsDemo.join(' · ')}</li></ul>
          <div><h3 className="mb-2 font-display font-bold text-teal-deep">Detail layanan</h3><ul className="flex flex-wrap gap-2">{d.services.map((s) => <li key={s}><Badge>{s}</Badge></li>)}</ul></div></section>
        <div className="md:col-span-2"><Disclaimer>Jadwal praktik dapat berubah. Buat janji temu terlebih dahulu untuk memastikan ketersediaan dokter.</Disclaimer></div>
        <nav aria-label="Profil dokter lainnya" className="grid gap-4 sm:grid-cols-2 md:col-span-2">
          {([['prev', prev, 'Dokter sebelumnya'], ['next', next, 'Dokter berikutnya']] as const).map(([dir, x, label]) => (
            <Link key={dir} to={`/doctors/${x.id}`} className={`group flex items-center gap-4 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 ${dir === 'next' ? 'sm:flex-row-reverse sm:text-right' : ''}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint text-teal-deep transition group-hover:bg-teal group-hover:text-white">{dir === 'prev' ? <ArrowLeft size={17} aria-hidden /> : <ArrowRight size={17} aria-hidden />}</span>
              <Portrait id={x.id} name={x.name} tone={x.tone} className="h-16 w-16 shrink-0 rounded-2xl" />
              <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wider text-ink/45">{label}</span><span className="block truncate font-display font-bold text-teal-deep">{x.name}, {x.title}</span><span className="block truncate text-sm text-ink/60">{x.specialty}</span></span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
