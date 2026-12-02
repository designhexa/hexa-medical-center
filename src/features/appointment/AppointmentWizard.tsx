import { useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, TriangleAlert, CalendarCheck, RotateCcw } from 'lucide-react'
import { services } from '@/data/services'
import { doctors } from '@/data/doctors'
import { packages } from '@/data/packages'
import { dayName, DAYS } from '@/utils/format'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/shared/icons'
import { Portrait } from '@/components/shared/Portrait'
import { cn } from '@/utils/cn'
import { useReducedMotion } from '@/engine/motion'

const STEPS = ['Layanan', 'Dokter', 'Tanggal', 'Jadwal', 'Data demo', 'Konfirmasi']
const fmtDate = (d: Date) => d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const key = (d: Date) => d.toISOString().slice(0, 10)

export function AppointmentWizard() {
  const [p] = useSearchParams()
  const reduced = useReducedMotion()
  const pre = doctors.byId(p.get('doctor') ?? '')
  const preSvc = services.where((s) => s.slug === (p.get('service') ?? pre?.specialtyId))[0]
  const pkg = packages.find((x) => x.id === p.get('package'))
  const [step, setStep] = useState(pre ? 2 : preSvc ? 1 : 0)
  const [svc, setSvc] = useState<string>(preSvc?.slug ?? '')
  const [doc, setDoc] = useState<string>(pre?.id ?? '')
  const [date, setDate] = useState<string>('')
  const [time, setTime] = useState('')
  const [form, setForm] = useState({ name: '', phone: '', email: '', agree: false })
  const [touched, setTouched] = useState(false)
  const [code] = useState(() => 'SIM-' + Math.random().toString(36).slice(2, 6).toUpperCase())

  const service = services.where((s) => s.slug === svc)[0]
  const docList = doctors.where((d) => d.specialtyId === svc)
  const doctor = doctors.byId(doc)
  const days = useMemo(() => Array.from({ length: 21 }, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i + 1); return d }), [])
  const errors = {
    name: form.name.trim().length < 2 ? 'Masukkan nama minimal 2 karakter (boleh nama panggilan).' : '',
    phone: !/^[0-9+\s-]{8,16}$/.test(form.phone.trim()) ? 'Masukkan nomor contoh 8–16 digit.' : '',
    email: form.email && !/^\S+@\S+\.\S+$/.test(form.email) ? 'Format email belum benar.' : '',
    agree: !form.agree ? 'Centang untuk menyatakan memahami bahwa ini adalah simulasi.' : '',
  }
  const formOk = !errors.name && !errors.phone && !errors.email && !errors.agree
  const can = [!!svc, !!doc, !!date, !!time, formOk, true][step]
  const next = () => { if (step === 4) { setTouched(true); if (!formOk) return } setStep((s) => Math.min(5, s + 1)) }
  const reset = () => { setStep(0); setSvc(''); setDoc(''); setDate(''); setTime(''); setForm({ name: '', phone: '', email: '', agree: false }); setTouched(false) }

  return (
    <div className="mx-auto max-w-4xl">
      <div role="alert" className="mb-6 flex gap-3 rounded-2xl border border-alert/20 bg-alert-soft p-4 text-sm text-[#7a1f19]"><TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden /><p><strong>Ini hanya simulasi.</strong> Reservasi tidak menghasilkan janji temu medis yang sebenarnya, data tidak dikirim ke mana pun, dan jangan memasukkan NIK, nomor BPJS, rekam medis, atau informasi kesehatan nyata. Untuk keadaan darurat hubungi IGD.</p></div>

      <ol className="mb-8 flex items-center gap-1 overflow-x-auto pb-2" aria-label="Langkah reservasi">
        {STEPS.map((s, i) => (
          <li key={s} className="flex min-w-fit flex-1 items-center gap-2" aria-current={i === step ? 'step' : undefined}>
            <button disabled={i > step} onClick={() => setStep(i)} className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold transition', i < step ? 'bg-teal text-white' : i === step ? 'bg-teal-deep text-white ring-4 ring-sage/60' : 'bg-mint text-teal-deep/50')} aria-label={`Langkah ${i + 1}: ${s}`}>{i < step ? <Check size={16} /> : i + 1}</button>
            <span className={cn('hidden text-xs font-semibold sm:block', i === step ? 'text-teal-deep' : 'text-ink/45')}>{s}</span>
            {i < STEPS.length - 1 && <span className={cn('h-px min-w-4 flex-1', i < step ? 'bg-teal' : 'bg-teal/15')} aria-hidden />}
          </li>
        ))}
      </ol>

      <div className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-9">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={reduced ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={reduced ? undefined : { opacity: 0, x: -20 }} transition={{ duration: 0.28 }}>
            {step === 0 && <>
              <h2 className="display-md mb-1 text-teal-deep">Pilih layanan</h2><p className="mb-6 text-ink/60">Layanan menentukan daftar dokter pada langkah berikutnya.</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Layanan">
                {services.all.map((s) => <button key={s.id} role="radio" aria-checked={svc === s.slug} onClick={() => { setSvc(s.slug); setDoc('') }} className={cn('flex items-center gap-3 rounded-2xl border p-4 text-left transition', svc === s.slug ? 'border-teal bg-mint' : 'border-teal/10 hover:bg-mint/50')}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-deep text-sage"><Icon name={s.icon} size={20} /></span><span className="text-sm font-semibold text-teal-deep">{s.name}</span></button>)}
              </div>
              {pkg && <p className="mt-4 rounded-xl bg-mint/70 p-3 text-sm text-teal-deep">Paket terpilih dari Package Builder: <strong>{pkg.name}</strong></p>}
            </>}
            {step === 1 && <>
              <h2 className="display-md mb-1 text-teal-deep">Pilih dokter</h2><p className="mb-6 text-ink/60">Dokter untuk layanan {service?.name}. Seluruh data fiktif.</p>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Dokter">
                {docList.map((d) => <button key={d.id} role="radio" aria-checked={doc === d.id} onClick={() => { setDoc(d.id); setDate(''); setTime('') }} className={cn('flex items-center gap-4 rounded-2xl border p-3 text-left transition', doc === d.id ? 'border-teal bg-mint' : 'border-teal/10 hover:bg-mint/50')}><Portrait id={d.id} name={d.name} tone={d.tone} className="h-16 w-16 shrink-0 rounded-xl" /><span><span className="block font-display font-bold text-teal-deep">{d.name}, {d.title}</span><span className="text-xs text-ink/60">{d.days.join(', ')} · {d.hours}</span></span></button>)}
              </div>
            </>}
            {step === 2 && <>
              <h2 className="display-md mb-1 text-teal-deep">Pilih tanggal</h2><p className="mb-6 text-ink/60">Hanya hari praktik {doctor?.name} ({doctor?.days.join(', ')}) yang dapat dipilih.</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7" role="radiogroup" aria-label="Tanggal">
                {days.map((d) => { const ok = doctor?.days.includes(dayName(d)); const k = key(d); return (
                  <button key={k} role="radio" aria-checked={date === k} disabled={!ok} onClick={() => { setDate(k); setTime('') }} className={cn('rounded-2xl border p-3 text-center transition disabled:cursor-not-allowed disabled:opacity-35', date === k ? 'border-teal bg-teal-deep text-white' : 'border-teal/10 hover:bg-mint/60')}>
                    <span className="block text-[11px] font-semibold uppercase opacity-70">{dayName(d).slice(0, 3)}</span><span className="block font-display text-xl font-bold">{d.getDate()}</span><span className="block text-[11px] opacity-70">{d.toLocaleDateString('id-ID', { month: 'short' })}</span></button>
                ) })}
              </div>
            </>}
            {step === 3 && <>
              <h2 className="display-md mb-1 text-teal-deep">Pilih jadwal</h2><p className="mb-6 text-ink/60">Jam demonstrasi untuk {date && fmtDate(new Date(date + 'T12:00:00'))}.</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Jam">
                {doctor?.slotsDemo.map((t) => <button key={t} role="radio" aria-checked={time === t} onClick={() => setTime(t)} className={cn('rounded-full border px-6 py-3 font-display font-semibold transition', time === t ? 'border-teal bg-teal-deep text-white' : 'border-teal/15 text-teal-deep hover:bg-mint')}>{t}</button>)}
              </div>
            </>}
            {step === 4 && <>
              <h2 className="display-md mb-1 text-teal-deep">Informasi demonstrasi</h2><p className="mb-6 text-ink/60">Gunakan data contoh. Jangan masukkan data pribadi sensitif.</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Nama (contoh)" error={touched && errors.name}><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="off" className="input" placeholder="mis. Budi Contoh" /></Field>
                <Field label="Nomor telepon (contoh)" error={touched && errors.phone}><input value={form.phone} inputMode="tel" onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="off" className="input" placeholder="mis. 0812 0000 0000" /></Field>
                <Field label="Email (opsional)" error={touched && errors.email}><input value={form.email} type="email" onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" className="input" placeholder="contoh@example.com" /></Field>
              </div>
              <label className="mt-6 flex items-start gap-3 text-sm"><input type="checkbox" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} className="mt-1 h-4 w-4 accent-[#087f83]" /><span>Saya memahami bahwa ini simulasi dan tidak membuat janji temu medis yang nyata.{touched && errors.agree && <span role="alert" className="mt-1 block text-alert">{errors.agree}</span>}</span></label>
            </>}
            {step === 5 && <>
              <div className="mb-6 flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-full bg-teal text-white"><CalendarCheck /></span><div><h2 className="display-md text-teal-deep">Simulasi reservasi selesai</h2><p className="text-ink/60">Kode simulasi: <strong className="font-mono text-teal-deep">{code}</strong></p></div></div>
              <dl className="divide-y divide-teal/10 rounded-2xl border border-teal/10 text-sm">
                {[['Layanan', service?.name], ['Dokter', doctor && `${doctor.name}, ${doctor.title}`], ['Lokasi', doctor?.room], ['Tanggal', date && fmtDate(new Date(date + 'T12:00:00'))], ['Jam', time], ['Nama', form.name], ['Telepon', form.phone], pkg ? ['Paket check-up', pkg.name] : null].filter(Boolean).map((r) => <div key={(r as string[])[0]} className="flex justify-between gap-4 p-3.5"><dt className="text-ink/55">{(r as string[])[0]}</dt><dd className="text-right font-semibold text-teal-deep">{(r as string[])[1]}</dd></div>)}
              </dl>
              <p className="mt-4 rounded-xl bg-alert-soft p-3 text-sm text-[#7a1f19]">Ini bukan janji temu sebenarnya dan tidak ada data yang dikirim. Untuk membuat janji nyata, hubungi rumah sakit melalui <Link className="underline" to="/contact">halaman Kontak</Link>.</p>
            </>}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between border-t border-teal/10 pt-6">
          {step === 5 ? <Button variant="ghost" onClick={reset}><RotateCcw size={16} /> Mulai simulasi baru</Button> : <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}><ArrowLeft size={16} /> Kembali</Button>}
          {step < 5 && <Button onClick={next} disabled={!can && step !== 4}>{step === 4 ? 'Konfirmasi simulasi' : 'Lanjut'} <ArrowRight size={16} /></Button>}
        </div>
      </div>
      <style>{`.input{height:3rem;width:100%;border-radius:9999px;background:#f1f6f3;padding:0 1.1rem;outline:none;border:1px solid rgba(16,63,67,.1)}.input:focus{border-color:#087f83;box-shadow:0 0 0 3px rgba(8,127,131,.2)}`}</style>
    </div>
  )
}
function Field({ label, error, children }: { label: string; error?: string | false; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block font-display text-sm font-semibold text-teal-deep">{label}</span>{children}{error && <span role="alert" className="mt-1 block text-xs text-alert">{error}</span>}</label>
}
void DAYS
