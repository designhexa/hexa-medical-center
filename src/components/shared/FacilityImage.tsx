import { useEffect, useState } from 'react'
import { ServiceImage, GALLERY_DIRS } from '@/components/shared/ServiceImage'
import { ArtPlaceholder, type ArtKind } from '@/components/shared/ArtPlaceholder'
import { cn } from '@/utils/cn'

/**
 * Foto per fasilitas (rasio 4:3 landscape). Urutan pencarian:
 * 1. public/images/fasilitas/<slug fasilitas>.(webp|jpg|png…) — foto khusus halaman fasilitas
 * 2. foto galeri beranda sebagai cadangan sementara
 */
const FACILITY_DIRS = ['/images/fasilitas']
const gallery: Record<string, { slug: string; dirs: string[] }> = {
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
  // 0 = foto fasilitas, 1 = foto galeri cadangan, 2 = ilustrasi
  const [stage, setStage] = useState(0)
  useEffect(() => { setStage(0) }, [slug])
  const g = gallery[slug]
  const a = art[slug] ?? { kind: 'lobby' as ArtKind, file: 'lobby.svg' }
  if (stage >= 2 || (stage === 1 && !g)) return <ArtPlaceholder kind={a.kind} file={a.file} className={className} label={label} />
  const src = stage === 0 ? { slug, dirs: FACILITY_DIRS } : g!
  return (
    <div className={cn('relative overflow-hidden bg-mint', className)}>
      <ServiceImage key={`${stage}-${src.slug}`} slug={src.slug} dirs={src.dirs} alt={label} priority={priority} onStatus={(st) => st === 'missing' && setStage((x) => (x === stage ? x + 1 : x))} className={cn('absolute inset-0 h-full w-full', imgClassName)} />
    </div>
  )
}
