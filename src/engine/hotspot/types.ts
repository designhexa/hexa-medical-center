export type Vec3 = [number, number, number]
/** Hotspot generik: posisi 3D (atau 2D persen), konten tooltip/panel, dan target fokus kamera. */
export interface Hotspot {
  id: string
  label: string
  title: string
  description: string
  position: Vec3
  /** Posisi kamera & target saat fokus; bila kosong dihitung otomatis dari position. */
  focus?: { position: Vec3; target: Vec3 }
  tag?: string
}
