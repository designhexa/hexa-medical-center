import { PageHero } from '@/components/shared/Section'
import { AppointmentWizard } from '@/features/appointment/AppointmentWizard'
import { usePageMeta } from '@/hooks/usePageMeta'
export default function Appointment() {
  usePageMeta('Buat Janji Temu', 'Buat janji temu dengan dokter spesialis HEXA Medical Center secara online.')
  return (<><PageHero eyebrow="Reservasi Online" title={['Buat janji temu,', 'tanpa antre lama.']} lead="Pilih layanan, dokter, dan jadwal dalam beberapa langkah. Tim kami akan menghubungi Anda untuk konfirmasi." /><div className="container-x py-10 md:py-14"><AppointmentWizard /></div></>)
}
