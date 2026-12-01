import { Link } from 'react-router-dom'
import { Gauge, Phone } from 'lucide-react'
import { Logo } from './Logo'
import { navItems } from '@/data/navigation'
import { EMERGENCY } from '@/data/facilities'
import { usePrefs } from '@/stores/prefs'
import { useReducedMotion } from '@/engine/motion'

export function Footer() {
  const reduced = useReducedMotion()
  const setMotion = usePrefs((s) => s.setMotion)
  return (
    <footer className="bg-ink pb-24 pt-16 text-white/75 on-dark md:pb-12">
      <div className="container-x grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm">A Better Healthcare Experience. Explore. Understand. Prepare.</p>
          <p className="mt-6 flex items-start gap-2 rounded-2xl bg-white/5 p-4 text-xs leading-relaxed"><Phone size={14} className="mt-0.5 shrink-0" aria-hidden /> <span><strong className="text-white">{EMERGENCY.label}: {EMERGENCY.number}.</strong> {EMERGENCY.note}</span></p>
        </div>
        <nav aria-label="Navigasi footer"><h2 className="eyebrow mb-4">Jelajahi</h2><ul className="space-y-2 text-sm">{navItems.map((n) => <li key={n.to}><Link className="hover:text-white" to={n.to}>{n.label}</Link></li>)}</ul></nav>
        <nav aria-label="Tautan lainnya"><h2 className="eyebrow mb-4">Lainnya</h2><ul className="space-y-2 text-sm">
          <li><Link className="hover:text-white" to="/body-explorer">Jelajah Tubuh</Link></li>
          <li><Link className="hover:text-white" to="/medical-checkup">Paket Medical Check-up</Link></li>
          <li><Link className="hover:text-white" to="/appointment">Simulasi Reservasi</Link></li>
          <li><Link className="hover:text-white" to="/contact">Kontak</Link></li>
          <li><button className="inline-flex items-center gap-2 hover:text-white" onClick={() => setMotion(reduced ? 'full' : 'reduced')}><Gauge size={14} aria-hidden /> {reduced ? 'Aktifkan animasi penuh' : 'Kurangi gerak'}</button></li>
        </ul></nav>
      </div>
      <div className="container-x mt-12 border-t border-white/10 pt-6 text-xs">
        <p>© HEXA Medical Center — situs demonstrasi dari HEXA Experience Engine. Seluruh nama dokter, jadwal, tarif, dan layanan adalah data fiktif dan tidak menggambarkan ketersediaan nyata. Konten tidak menggantikan nasihat medis.</p>
      </div>
    </footer>
  )
}
