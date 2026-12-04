import { useSearchParams } from 'react-router-dom'
import { PageHero, Disclaimer } from '@/components/shared/Section'
import { PatientJourneySimulator } from '@/experiences/healthcare/patient-journey/PatientJourneySimulator'
import { usePageMeta } from '@/hooks/usePageMeta'
import { POLICY_NOTE } from '@/data/journeys'

export default function PatientJourney() {
  usePageMeta('Panduan Pasien', 'Panduan perjalanan pasien interaktif di HEXA Medical Center: dari pintu masuk hingga selesai, dengan rute animasi dan percabangan kondisional.')
  const [p] = useSearchParams()
  return (
    <>
      <PageHero eyebrow="Patient Journey Simulator" title={['Ketahui alurnya,', 'sebelum Anda melangkah.']} lead="Pilih jenis kunjungan, lalu ikuti rute dan tahapan satu per satu. Tidak semua pasien melalui semua tahapan." />
      <div className="container-x py-10 md:py-14">
        <PatientJourneySimulator initialId={p.get('type') ?? 'baru'} />
        <Disclaimer className="mt-8">{POLICY_NOTE} Petugas pendaftaran kami siap membantu bila Anda memerlukan bantuan.</Disclaimer>
      </div>
    </>
  )
}
