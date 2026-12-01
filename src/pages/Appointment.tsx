import { PageHero } from '@/components/shared/Section'
import { AppointmentWizard } from '@/features/appointment/AppointmentWizard'
import { usePageMeta } from '@/hooks/usePageMeta'
export default function Appointment() {
  usePageMeta('Buat Janji Temu (Simulasi)', 'Simulasi reservasi janji temu multi-langkah. Tidak menghasilkan janji temu medis yang sebenarnya.')
  return (<><PageHero eyebrow="Simulasi Reservasi" title={['Buat janji temu,', 'tanpa risiko apa pun.']} lead="Rasakan alur reservasi enam langkah. Ini hanya simulasi — tidak ada data yang dikirim." /><div className="container-x py-10 md:py-14"><AppointmentWizard /></div></>)
}
