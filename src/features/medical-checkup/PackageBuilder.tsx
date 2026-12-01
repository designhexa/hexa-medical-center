import { useMemo, useState } from 'react'
import { Check, Minus, ArrowRight, RotateCcw } from 'lucide-react'
import { packages, checkupItems, PACKAGE_DISCLAIMER } from '@/data/packages'
import { rupiah } from '@/utils/format'
import { LinkButton, Button } from '@/components/ui/button'
import { Disclaimer } from '@/components/shared/Section'
import { cn } from '@/utils/cn'

export function PackageBuilder() {
  const [pid, setPid] = useState('executive')
  const pkg = packages.find((p) => p.id === pid)!
  const [custom, setCustom] = useState<Set<string>>(new Set(pkg.items))
  const [compare, setCompare] = useState<string[]>(['basic', 'executive', 'heart'])
  const pick = (id: string) => { setPid(id); setCustom(new Set(packages.find((p) => p.id === id)!.items)) }
  const price = (ids: Iterable<string>) => [...ids].reduce((s, id) => s + (checkupItems.find((i) => i.id === id)?.price ?? 0), 0)
  const total = useMemo(() => price(custom), [custom])
  const groups = [...new Set(checkupItems.map((i) => i.group))]
  const modified = custom.size !== pkg.items.length || pkg.items.some((i) => !custom.has(i))
  const toggle = (id: string) => setCustom((c) => { const n = new Set(c); n.has(id) ? n.delete(id) : n.add(id); return n })
  const toggleCmp = (id: string) => setCompare((c) => c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? [...c.slice(1), id] : [...c, id])
  return (
    <div className="space-y-12">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5" role="radiogroup" aria-label="Paket check-up">
        {packages.map((p) => (
          <button key={p.id} role="radio" aria-checked={pid === p.id} onClick={() => pick(p.id)} className={cn('flex flex-col rounded-[var(--radius-card)] border p-5 text-left transition-all duration-300', pid === p.id ? 'border-teal-deep bg-teal-deep text-white shadow-[var(--shadow-soft)] -translate-y-1' : 'border-teal/10 bg-white hover:-translate-y-0.5')}>
            <span className={cn('eyebrow', pid === p.id && '!text-sage')}>{p.audience}</span>
            <span className="mt-2 font-display text-lg font-bold leading-tight">{p.name}</span>
            <span className={cn('mt-2 text-sm', pid === p.id ? 'text-white/70' : 'text-ink/60')}>{p.tagline}</span>
            <span className="mt-auto pt-4 font-display font-bold">{rupiah(price(p.items))}<span className={cn('block text-[11px] font-normal', pid === p.id ? 'text-white/60' : 'text-ink/50')}>{p.items.length} pemeriksaan · harga demo</span></span>
          </button>
        ))}
      </div>

      <section aria-labelledby="builder" className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 id="builder" className="display-md text-teal-deep">Susun pilihan pemeriksaan</h2>{modified && <Button variant="soft" size="sm" onClick={() => setCustom(new Set(pkg.items))}><RotateCcw size={14} /> Kembali ke isi paket</Button>}</div>
          {groups.map((g) => (
            <fieldset key={g} className="mb-5"><legend className="eyebrow mb-2">{g}</legend>
              <ul className="grid gap-2 sm:grid-cols-2">
                {checkupItems.filter((i) => i.group === g).map((i) => { const on = custom.has(i.id); const inPkg = pkg.items.includes(i.id); return (
                  <li key={i.id}><label className={cn('flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-sm transition', on ? 'border-teal bg-mint/70' : 'border-teal/10 hover:bg-mint/40')}>
                    <input type="checkbox" checked={on} onChange={() => toggle(i.id)} className="h-4 w-4 accent-[#087f83]" />
                    <span className="flex-1"><span className="block font-semibold text-teal-deep">{i.name}</span><span className="text-xs text-ink/55">{rupiah(i.price)}{inPkg ? ' · dalam paket' : ''}</span></span></label></li>
                ) })}
              </ul></fieldset>
          ))}
        </div>
        <aside className="h-fit rounded-[var(--radius-card)] bg-teal-deep p-7 text-white shadow-[var(--shadow-soft)] on-dark lg:sticky lg:top-28" aria-live="polite">
          <p className="eyebrow">Ringkasan{modified ? ' · disesuaikan' : ''}</p>
          <h3 className="mt-2 font-display text-2xl font-bold">{pkg.name}</h3>
          <p className="mt-4 text-sm text-white/70">{custom.size} pemeriksaan dipilih</p>
          <p className="mt-1 font-display text-4xl font-extrabold">{rupiah(total)}</p>
          <p className="text-xs text-white/60">Estimasi harga demonstrasi</p>
          <ul className="mt-5 max-h-52 space-y-1 overflow-y-auto pr-1 text-sm text-white/80">{[...custom].map((id) => <li key={id} className="flex gap-2"><Check size={14} className="mt-1 shrink-0 text-sage" aria-hidden />{checkupItems.find((i) => i.id === id)?.name}</li>)}</ul>
          <LinkButton to={`/appointment?service=medical-checkup&package=${pkg.id}`} variant="light" size="lg" className="mt-6 w-full">Lanjut ke simulasi reservasi <ArrowRight size={16} /></LinkButton>
        </aside>
      </section>

      <section aria-labelledby="cmp" className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-soft)] sm:p-8">
        <h2 id="cmp" className="display-md mb-2 text-teal-deep">Bandingkan paket</h2>
        <div className="mb-5 flex flex-wrap gap-1.5" role="group" aria-label="Pilih hingga 3 paket untuk dibandingkan">{packages.map((p) => <button key={p.id} aria-pressed={compare.includes(p.id)} onClick={() => toggleCmp(p.id)} className={cn('rounded-full px-4 py-1.5 text-sm font-semibold', compare.includes(p.id) ? 'bg-teal-deep text-white' : 'bg-mint text-teal-deep hover:bg-sage')}>{p.name}</button>)}</div>
        <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm">
          <thead><tr className="border-b border-teal/10"><th className="p-3 font-display text-xs uppercase tracking-wider text-ink/50">Pemeriksaan</th>{compare.map((id) => <th key={id} className="p-3 font-display text-teal-deep">{packages.find((p) => p.id === id)?.name}</th>)}</tr></thead>
          <tbody className="divide-y divide-teal/5">
            {checkupItems.map((i) => <tr key={i.id}><th scope="row" className="p-3 font-medium">{i.name}<span className="ml-2 text-xs font-normal text-ink/40">{i.group}</span></th>{compare.map((id) => <td key={id} className="p-3">{packages.find((p) => p.id === id)!.items.includes(i.id) ? <Check size={18} className="text-teal" aria-label="Termasuk" /> : <Minus size={16} className="text-ink/25" aria-label="Tidak termasuk" />}</td>)}</tr>)}
            <tr className="bg-mint/50 font-bold text-teal-deep"><th scope="row" className="p-3">Estimasi harga demo</th>{compare.map((id) => <td key={id} className="p-3">{rupiah(price(packages.find((p) => p.id === id)!.items))}</td>)}</tr>
          </tbody></table></div>
      </section>
      <Disclaimer>{PACKAGE_DISCLAIMER}</Disclaimer>
    </div>
  )
}
