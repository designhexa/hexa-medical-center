import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ServiceImage } from '@/components/shared/ServiceImage'
import { Check, MapPin, ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react'
import { services } from '@/data/services'
import { doctors } from '@/data/doctors'
import { hospital } from '@/data/hospital'
import { PageHero, Disclaimer } from '@/components/shared/Section'
import { LinkButton } from '@/components/ui/button'
import { Portrait } from '@/components/shared/Portrait'
import { Icon } from '@/components/shared/icons'
import { usePageMeta } from '@/hooks/usePageMeta'
import NotFound from './NotFound'

export default function ServiceDetail() {
  const { slug } = useParams()
  const s = services.all.find((x) => x.slug === slug)
  const [img, setImg] = useState<'loaded' | 'missing' | 'pending'>('pending')
  usePageMeta(s?.name, s?.description)
  if (!s) return <NotFound />
  const docs = doctors.where((d) => d.specialtyId === s.slug)
  const room = s.roomId ? hospital.roomById(s.roomId) : undefined
  // navigasi berputar ke layanan sebelumnya/berikutnya
  const list = services.all
  const idx = list.findIndex((x) => x.slug === s.slug)
  const prev = list[(idx - 1 + list.length) % list.length]
  const next = list[(idx + 1) % list.length]
  const nav = (
    <nav aria-label="Navigasi layanan" className="flex items-center justify-between gap-3">
      <Link to="/services" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 transition hover:bg-white/10"><LayoutGrid size={15} aria-hidden /> Semua layanan</Link>
      <div className="flex items-center gap-2">
        <span className="hidden text-sm text-white/55 sm:inline">{idx + 1} / {list.length}</span>
        <Link to={`/services/${prev.slug}`} aria-label={`Layanan sebelumnya: ${prev.name}`} title={prev.name} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white transition hover:bg-white/10"><ArrowLeft size={17} aria-hidden /></Link>
        <Link to={`/services/${next.slug}`} aria-label={`Layanan berikutnya: ${next.name}`} title={next.name} className="grid h-10 w-10 place-items-center rounded-full bg-white text-teal-deep transition hover:bg-sage"><ArrowRight size={17} aria-hidden /></Link>
      </div>
    </nav>
  )
  return (
    <>
      <PageHero nav={nav} eyebrow={`Layanan · ${s.specialty}`} title={[s.name]} lead={s.description}>
        <div className="flex flex-wrap gap-3"><LinkButton to={`/doctors?spec=${s.slug}`} variant="light">Temukan dokter</LinkButton>{s.slug === 'medical-checkup' ? <LinkButton to="/medical-checkup" variant="glass">Lihat paket</LinkButton> : <LinkButton to="/appointment" variant="glass">Buat Janji Temu</LinkButton>}</div>
      </PageHero>
      {/* susunan 2×2: foto — layanan tersedia, lokasi — dokter terkait */}
      <div className="container-x grid items-start gap-8 py-14 md:grid-cols-2 md:gap-10 md:py-20">
        <figure className={img === 'loaded' ? 'overflow-hidden rounded-[var(--radius-card)] bg-mint shadow-[var(--shadow-soft)]' : 'hidden'}>
          {/* foto layanan berrasio 16:9 — ditampilkan utuh */}
          <ServiceImage key={s.slug} slug={s.slug} alt={`Layanan ${s.name}`} priority onStatus={setImg} className="aspect-video w-full" />
        </figure>
        <section className={img === 'loaded' ? '' : 'md:col-span-2'} aria-labelledby="svc-list">
          <h2 id="svc-list" className="display-md text-teal-deep">Layanan yang tersedia</h2>
          <ul className="mt-5 space-y-3">{s.highlights.map((h) => <li key={h} className="flex gap-3 text-lg"><Check className="mt-1 shrink-0 text-teal" size={20} aria-hidden />{h}</li>)}</ul>
        </section>
        {room && <section className="rounded-[var(--radius-card)] bg-mint p-6 md:p-8"><p className="eyebrow">Lokasi</p><p className="mt-2 flex items-center gap-2 font-display text-xl font-bold text-teal-deep"><MapPin size={18} aria-hidden />{room.name} · Lantai {room.level}</p><p className="mt-2 text-sm text-ink/65">Lihat letak ruangan dan rute menuju ke sana di denah 3D rumah sakit.</p><LinkButton to={`/explore?room=${room.id}`} variant="dark" size="sm" className="mt-4">Lihat di Hospital Explorer</LinkButton></section>}
        <aside className={room ? '' : 'md:col-span-2'}><h2 className="display-md mb-5 text-teal-deep">Dokter terkait</h2>
          {docs.length ? <ul className="space-y-3">{docs.map((d) => <li key={d.id}><Link to={`/doctors/${d.id}`} className="flex items-center gap-4 rounded-2xl border border-teal/10 bg-white p-3 transition hover:bg-mint/50"><Portrait id={d.id} name={d.name} tone={d.tone} className="h-16 w-16 shrink-0 rounded-xl" /><span><span className="block font-display font-bold text-teal-deep">{d.name}, {d.title}</span><span className="text-xs text-ink/60">{d.days.join(', ')} · {d.hours}</span></span></Link></li>)}</ul> : <p className="text-ink/60">Hubungi kami untuk jadwal dokter layanan ini.</p>}
        </aside>
        <Disclaimer className="md:col-span-2">Informasi layanan bersifat umum. Konsultasikan kondisi Anda dengan dokter.</Disclaimer>
        <nav aria-label="Layanan lainnya" className="grid gap-4 sm:grid-cols-2 md:col-span-2">
          {([['prev', prev, 'Layanan sebelumnya'], ['next', next, 'Layanan berikutnya']] as const).map(([dir, x, label]) => (
            <Link key={dir} to={`/services/${x.slug}`} className={`group flex items-center gap-4 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 ${dir === 'next' ? 'sm:flex-row-reverse sm:text-right' : ''}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mint text-teal-deep transition group-hover:bg-teal group-hover:text-white">{dir === 'prev' ? <ArrowLeft size={17} aria-hidden /> : <ArrowRight size={17} aria-hidden />}</span>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-teal-deep text-sage"><Icon name={x.icon} size={24} /></span>
              <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wider text-ink/45">{label}</span><span className="block truncate font-display font-bold text-teal-deep">{x.name}</span><span className="block truncate text-sm text-ink/60">{x.short}</span></span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
