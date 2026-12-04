import { useState } from 'react'
import { ServiceImage, GALLERY_DIRS } from '@/components/shared/ServiceImage'
import { ArtPlaceholder, type ArtKind } from '@/components/shared/ArtPlaceholder'
import { cn } from '@/utils/cn'

/** Foto per fasilitas: slug fasilitas → nama berkas di public/images/galeri (atau public/images). */
const photo: Record<string, { slug: string; dirs: string[] }> = {
  'rawat-inap': { slug: 'kamar-rawat-inap', dirs: GALLERY_DIRS },
  'healing-garden': { slug: 'healing-garden', dirs: GALLERY_DIRS },
  'ruang-tunggu': { slug: 'ruang-tunggu', dirs: GALLERY_DIRS },
  'medical-checkup-center': { slug: 'medical-checkup-center', dirs: GALLERY_DIRS },
  igd: { slug: 'entrance', dirs: ['/images'] },
  lobby: { slug: 'main-lobby', dirs: GALLERY_DIRS },
}
const art: Record<string, { kind: ArtKind; file: string }> = {
  'rawat-inap': { kind: 'room', file: 'room-standard.svg' },
  'healing-garden': { kind: 'garden', file: 'healing-garden.svg' },
  'ruang-tunggu': { kind: 'waiting', file: 'waiting-area.svg' },
  igd: { kind: 'lobby', file: 'lobby.svg' },
  'medical-checkup-center': { kind: 'lab', file: 'mcu.svg' },
  rehabilitasi: { kind: 'waiting', file: 'waiting-area.svg' },
}

/** Foto fasilitas bila tersedia; bila tidak, ilustrasi placeholder. */
export function FacilityImage({ slug, label, className, imgClassName, priority }: { slug: string; label: string; className?: string; imgClassName?: string; priority?: boolean }) {
  const p = photo[slug]
  const [missing, setMissing] = useState(!p)
  const a = art[slug] ?? { kind: 'lobby' as ArtKind, file: 'lobby.svg' }
  if (missing || !p) return <ArtPlaceholder kind={a.kind} file={a.file} className={className} label={label} />
  return (
    <div className={cn('relative overflow-hidden bg-mint', className)}>
      <ServiceImage slug={p.slug} dirs={p.dirs} alt={label} priority={priority} onStatus={(s) => s === 'missing' && setMissing(true)} className={cn('absolute inset-0 h-full w-full', imgClassName)} />
    </div>
  )
}
