/** Content Engine — registry bertipe untuk konten terstruktur (layanan, dokter, fasilitas, prosedur, dll). */
export interface ContentCollection<T extends { id: string }> {
  all: readonly T[]
  byId: (id: string) => T | undefined
  where: (pred: (item: T) => boolean) => T[]
}
export function defineCollection<T extends { id: string }>(items: readonly T[]): ContentCollection<T> {
  const map = new Map(items.map((i) => [i.id, i]))
  return { all: items, byId: (id) => map.get(id), where: (p) => items.filter(p) }
}

export interface PageConfig {
  path: string
  title: string
  description: string
  status: 'ready' | 'coming-soon'
}
