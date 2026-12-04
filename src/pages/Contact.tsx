import { Phone, MapPin, Mail, Siren } from 'lucide-react'
import { PageHero, Disclaimer } from '@/components/shared/Section'
import { EMERGENCY } from '@/data/facilities'
import { usePageMeta } from '@/hooks/usePageMeta'
export default function Contact() {
  usePageMeta('Kontak', 'Kontak HEXA Medical Center dan informasi IGD 24 jam.')
  return (
    <>
      <PageHero eyebrow="Kontak" title={['Kami siap', 'membantu Anda.']} lead="Hubungi kami untuk informasi layanan, jadwal dokter, atau reservasi kamar." />
      <div className="container-x grid gap-6 py-14 md:grid-cols-2 md:py-20">
        <section className="rounded-[var(--radius-card)] bg-alert-soft p-8" aria-labelledby="igd"><Siren className="text-alert" aria-hidden /><h2 id="igd" className="display-md mt-3 text-[#7a1f19]">IGD 24 jam</h2><a href={`tel:${EMERGENCY.number}`} className="mt-3 inline-block font-display text-5xl font-extrabold text-alert">{EMERGENCY.number}</a><p className="mt-4 text-sm text-[#7a1f19]/85">{EMERGENCY.note}</p></section>
        <section className="rounded-[var(--radius-card)] bg-white p-8 shadow-[var(--shadow-soft)]"><h2 className="display-md text-teal-deep">Informasi umum</h2>
          <ul className="mt-5 space-y-4 text-ink/75"><li className="flex gap-3"><Phone className="mt-0.5 text-teal" size={18} aria-hidden />(021) 555-0100</li><li className="flex gap-3"><Mail className="mt-0.5 text-teal" size={18} aria-hidden />info@hexamedical.co.id</li><li className="flex gap-3"><MapPin className="mt-0.5 text-teal" size={18} aria-hidden />Jl. Sehat Raya No. 6, Jakarta</li></ul></section>
        <div className="md:col-span-2"><Disclaimer>Untuk membuat janji dengan dokter, gunakan halaman Buat Janji Temu. Layanan informasi telepon tersedia setiap hari pukul 07.00–21.00.</Disclaimer></div>
      </div>
    </>
  )
}
