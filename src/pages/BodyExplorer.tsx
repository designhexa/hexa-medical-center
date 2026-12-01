import { PageHero } from '@/components/shared/Section'
import { BodyExplorer } from '@/experiences/healthcare/human-body/BodyExplorer'
import { usePageMeta } from '@/hooks/usePageMeta'
export default function BodyExplorerPage() {
  usePageMeta('Jelajah Tubuh', 'Temukan layanan kesehatan dan spesialisasi dokter melalui ilustrasi tubuh interaktif. Hanya untuk navigasi layanan, bukan diagnosis.')
  return (<><PageHero eyebrow="Human Body Explorer" title={['Mulai dari bagian tubuh,', 'temukan layanannya.']} lead="Pilih sebuah area untuk melihat layanan, spesialisasi dokter, dan tautan terkait." /><div className="container-x py-10 md:py-14"><BodyExplorer /></div></>)
}
