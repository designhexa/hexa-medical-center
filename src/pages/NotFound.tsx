import { PageHero } from '@/components/shared/Section'
import { LinkButton } from '@/components/ui/button'
import { usePageMeta } from '@/hooks/usePageMeta'
export default function NotFound() {
  usePageMeta('Halaman tidak ditemukan')
  return (<><PageHero eyebrow="404" title={['Halaman tidak', 'ditemukan.']} lead="Alamat yang Anda tuju tidak tersedia." /><div className="container-x flex gap-3 py-14"><LinkButton to="/" variant="dark">Ke Beranda</LinkButton><LinkButton to="/explore" variant="ghost">Jelajahi Rumah Sakit</LinkButton></div></>)
}
