import { PageHero } from '@/components/shared/Section'
import { PackageBuilder } from '@/features/medical-checkup/PackageBuilder'
import { usePageMeta } from '@/hooks/usePageMeta'
export default function MedicalCheckup() {
  usePageMeta('Paket Medical Check-up', 'Bandingkan paket medical check-up, susun pilihan pemeriksaan, dan buat janji pemeriksaan secara online.')
  return (<><PageHero eyebrow="Medical Check-up Package Builder" title={['Susun paket check-up', 'yang Anda pahami.']} lead="Bandingkan isi paket, lihat rincian pemeriksaan, dan sesuaikan pilihan dengan kebutuhan Anda." /><div className="container-x py-10 md:py-14"><PackageBuilder /></div></>)
}
