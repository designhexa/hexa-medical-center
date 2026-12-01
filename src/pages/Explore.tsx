import { HospitalExplorer } from '@/experiences/healthcare/hospital-explorer/HospitalExplorer'
import { PageHero } from '@/components/shared/Section'
import { usePageMeta } from '@/hooks/usePageMeta'
import { Disclaimer } from '@/components/shared/Section'

export default function Explore() {
  usePageMeta('Jelajahi Rumah Sakit', 'Jelajahi gedung HEXA Medical Center secara 3D interaktif: exploded floor view, rute dari pintu masuk, dan detail setiap ruangan.')
  return (
    <>
      <PageHero compact eyebrow="Interactive Hospital Explorer" title={['Kenali setiap lantai', 'sebelum Anda datang.']} lead="Putar, perbesar, dan pisahkan lantai gedung. Pilih ruangan untuk melihat rute ilustratif dari pintu masuk." />
      <div className="container-x py-6 md:py-10">
        <HospitalExplorer />
        <Disclaimer className="mt-6">Model gedung dan tata letak ruangan merupakan ilustrasi prosedural untuk demonstrasi, bukan denah resmi.</Disclaimer>
      </div>
    </>
  )
}
