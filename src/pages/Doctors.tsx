import { PageHero } from '@/components/shared/Section'
import { DoctorFinder } from '@/features/doctor-finder/DoctorFinder'
import { usePageMeta } from '@/hooks/usePageMeta'
export default function Doctors() {
  usePageMeta('Dokter Kami', 'Cari dokter berdasarkan nama, spesialisasi, dan hari praktik di HEXA Medical Center (data demonstrasi).')
  return (<><PageHero eyebrow="Smart Doctor Finder" title={['Temukan dokter', 'yang sesuai kebutuhan.']} lead="Cari berdasarkan nama, spesialisasi, atau hari praktik." /><div className="container-x py-10 md:py-14"><DoctorFinder /></div></>)
}
