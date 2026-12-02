import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/utils/cn'

const DIRS = ['/images/layanan', '/image/layanan']
const GALLERY_DIRS = ['/images/galeri', '/image/galeri']
const EXTS = ['webp', 'jpg', 'jpeg', 'png', 'avif']

/** Daftar kandidat URL untuk gambar layanan: public/images/layanan/<slug>.<ext> (juga /image/layanan). */
export const serviceImageCandidates = (slug: string, dirs: string[] = DIRS) => dirs.flatMap((d) => EXTS.map((e) => `${d}/${slug}.${e}`))
export { GALLERY_DIRS }

/**
 * Gambar layanan berdasarkan slug. Mencoba beberapa ekstensi/folder; bila tidak ada satu pun,
 * tidak merender apa pun dan memanggil onStatus('missing') agar pemanggil memakai visual cadangan.
 */
export function ServiceImage({ slug, alt = '', className, onStatus, priority, dirs }: { dirs?: string[]; slug: string; alt?: string; className?: string; onStatus?: (s: 'loaded' | 'missing') => void; priority?: boolean }) {
  const list = useMemo(() => serviceImageCandidates(slug, dirs), [slug, dirs])
  const [i, setI] = useState(0)
  useEffect(() => { setI(0) }, [slug])
  useEffect(() => { if (i >= list.length) onStatus?.('missing') }, [i, list.length, onStatus])
  if (i >= list.length) return null
  return <img key={list[i]} src={list[i]} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" onLoad={() => onStatus?.('loaded')} onError={() => setI(i + 1)} className={cn('object-cover', className)} />
}
