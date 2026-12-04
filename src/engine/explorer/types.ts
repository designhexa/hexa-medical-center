/** 3D Explorer Engine — spesifikasi model prosedural yang domain-agnostik. */
export type RoomCategory = 'public' | 'emergency' | 'clinic' | 'diagnostic' | 'inpatient' | 'wellness' | 'support'
export type FurnitureKind = 'seats' | 'counter' | 'bed' | 'desk' | 'ward' | 'garden' | 'lab' | 'scanner' | 'pharmacy' | 'gym' | 'none'

export interface RoomSpec {
  id: string
  name: string
  category: RoomCategory
  /** Sisi koridor: N (utara) atau S (selatan) */
  side: 'N' | 'S'
  /** Lebar relatif; dinormalisasi otomatis agar mengisi lebar lantai */
  width: number
  furniture?: FurnitureKind
  description: string
  hours?: string
  /** Slug layanan terkait (untuk tautan) */
  serviceSlug?: string
  highlights?: string[]
  /** Jumlah bilik kamar bersekat di dalam ruangan (masing-masing berpintu ke koridor) */
  units?: number
  /** Kelas kamar rawat inap — menentukan isi tiap bilik */
  tier?: 'standard' | 'deluxe' | 'vip' | 'executive'
  /** Ruangan punya pintu luar di dinding belakang (mis. pintu IGD) */
  exteriorDoor?: boolean
  /** Sisi tanpa dinding (ruang terbuka menyatu): 'corridor' = dinding koridor utama, 'W'/'E' = dinding samping barat/timur */
  openSides?: ('corridor' | 'W' | 'E')[]
}
export interface FloorSpec { id: string; level: number; name: string; tagline: string; rooms: RoomSpec[] }
export interface ModelSpec {
  id: string
  name: string
  /** Lebar (x) dan kedalaman (z) lantai dalam satuan unit */
  footprint: { w: number; d: number }
  corridorWidth: number
  floorHeight: number
  /** Lebar inti vertikal (lift/tangga) di ujung timur */
  coreWidth: number
  floors: FloorSpec[]
  entranceRoomId: string
  /** Opsional: file GLB pengganti model prosedural (lihat README) */
  glbUrl?: string
}
export interface LaidOutRoom extends RoomSpec {
  floorId: string
  level: number
  /** Pusat ruangan (x,z) dan ukuran */
  cx: number; cz: number; w: number; d: number
  /** Titik pintu di tepi koridor */
  doorX: number; doorZ: number
}
export interface LaidOutFloor extends Omit<FloorSpec, 'rooms'> { rooms: LaidOutRoom[] }
export interface LaidOutModel {
  spec: ModelSpec
  floors: LaidOutFloor[]
  rooms: LaidOutRoom[]
  roomById: (id: string) => LaidOutRoom | undefined
  coreX: number
}
export type Segment = { level: number; points: [number, number][] }
