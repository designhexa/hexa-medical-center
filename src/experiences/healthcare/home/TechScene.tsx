import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { SectionHeading } from '@/components/shared/Section'
import { LazyMount } from '@/engine/scene'
import { LazyEquipmentViewer } from '@/experiences/healthcare/medical-procedure/LazyEquipmentViewer'
import type { EquipmentKind } from '@/experiences/healthcare/medical-procedure/EquipmentViewer'
import { ViewportSkeleton } from '@/components/shared/Skeleton'
import { ArtPlaceholder } from '@/components/shared/ArtPlaceholder'
import { LinkButton } from '@/components/ui/button'
import { useReducedMotion } from '@/engine/motion'
import { supportsWebGL } from '@/utils/webgl'
import { cn } from '@/utils/cn'

const items: { id: EquipmentKind; name: string; line: string; text: string; to?: string }[] = [
  { id: 'mri', name: 'MRI Scanner', line: 'Citra jaringan lunak yang rinci', text: 'Memakai medan magnet dan gelombang radio — tanpa radiasi pengion. Pelajari langkah pemeriksaannya.', to: '/medical-procedures/mri' },
  { id: 'ct', name: 'CT Scanner', line: 'Potongan tubuh dalam hitungan menit', text: 'Gantry berputar mengambil banyak citra sinar-X yang digabung menjadi irisan penampang.', to: '/medical-procedures/ct-scan' },
  { id: 'usg', name: 'Ultrasound', line: 'Gelombang suara waktu nyata', text: 'Transduser memancarkan gelombang suara; pantulannya diubah menjadi citra langsung di layar.', to: '/medical-procedures/usg' },
  { id: 'xray', name: 'Digital X-Ray', line: 'Rontgen cepat, hasil digital', text: 'Detektor digital menangkap citra langsung sehingga hasil lebih cepat tersedia untuk dokter.', to: '/medical-procedures/digital-x-ray' },
  { id: 'lab', name: 'Peralatan Laboratorium', line: 'Analisis sampel terotomasi', text: 'Sentrifus dan analyzer otomatis membantu memproses sampel secara konsisten.', to: '/medical-procedures/laboratorium' },
]
export function TechScene() {
  const [id, setId] = useState<EquipmentKind>('mri')
  const reduced = useReducedMotion()
  const [webgl] = useState(() => supportsWebGL())
  const cur = items.find((i) => i.id === id)!
  return (
    <section id="teknologi" aria-labelledby="tech-h" className="relative overflow-hidden bg-teal-deep py-24 text-white on-dark md:py-36">
      <div aria-hidden className="pointer-events-none absolute -left-32 top-10 h-[40rem] w-[40rem] rounded-full border border-sage/10" />
      <div className="container-x relative">
        <div id="tech-h"><SectionHeading dark eyebrow="Technology That Cares" title={['Teknologi yang', 'bekerja untuk Anda.']} lead="Putar peralatan dan ketuk penanda untuk melihat fungsi tiap bagiannya." /></div>
        <div className="mt-12 grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="flex flex-col gap-2" role="tablist" aria-label="Peralatan medis">
            {items.map((it) => (
              <button key={it.id} role="tab" aria-selected={it.id === id} onClick={() => setId(it.id)} className={cn('rounded-2xl border px-5 py-4 text-left transition-all duration-300', it.id === id ? 'border-sage bg-white text-teal-deep' : 'border-white/10 bg-white/5 text-white hover:bg-white/10')}>
                <span className="block font-display font-bold">{it.name}</span><span className={cn('text-sm', it.id === id ? 'text-ink/65' : 'text-white/60')}>{it.line}</span>
              </button>
            ))}
          </div>
          <div className="relative min-h-[460px] overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-b from-[#1a5558] to-[#0f3a3e] lg:min-h-[520px]">
            {webgl ? (
              <LazyMount rootMargin="400px" className="absolute inset-0" fallback={<ViewportSkeleton label="Menyiapkan model 3D…" />}><LazyEquipmentViewer kind={id} reduced={reduced} /></LazyMount>
            ) : <ArtPlaceholder kind="scanner" file="mri-room.jpg" className="absolute inset-0" label="Ilustrasi peralatan medis" />}
            <div className="pointer-events-none absolute left-4 top-4 max-w-xs rounded-2xl glass-dark p-4"><p className="font-display font-bold">{cur.name}</p><p className="mt-1 text-sm text-white/75">{cur.text}</p></div>
            {cur.to && <div className="absolute right-4 top-4"><LinkButton to={cur.to} variant="light" size="sm">Lihat prosedur <ArrowRight size={14} /></LinkButton></div>}
          </div>
        </div>
      </div>
    </section>
  )
}
