import { Hourglass } from 'lucide-react'
import { LinkButton } from '@/components/ui/button'
import { PageHero } from './Section'
import { usePageMeta } from '@/hooks/usePageMeta'
export function ComingSoon({ title, description, backTo = '/', backLabel = 'Kembali ke Beranda' }: { title: string; description: string; backTo?: string; backLabel?: string }) {
  usePageMeta(title)
  return (
    <>
      <PageHero eyebrow="Segera hadir" title={[title]} lead={description} />
      <div className="container-x py-16">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-[var(--radius-card)] border border-teal/15 bg-white p-10 text-center shadow-[var(--shadow-soft)]">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-mint text-teal"><Hourglass /></span>
          <h2 className="display-md text-teal-deep">Halaman ini belum masuk tahap implementasi</h2>
          <p className="text-ink/70">Pengalaman interaktif untuk halaman ini sedang disiapkan pada fase pengembangan berikutnya.</p>
          <LinkButton to={backTo} variant="dark">{backLabel}</LinkButton>
        </div>
      </div>
    </>
  )
}
