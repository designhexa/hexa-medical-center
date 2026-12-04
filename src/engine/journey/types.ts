/** Journey Engine — langkah perjalanan generik dengan percabangan kondisional. */
export interface JourneyStep {
  id: string
  title: string
  summary: string
  detail: string
  /** ID lokasi (ruangan) pada model atau 'entrance' */
  locationId: string
  /** Opsional: penunjuk arah pada denah menuju ruangan lain (mis. pos perawat), dimulai dari tangga/pintu masuk lantai itu */
  guideToId?: string
  duration?: string
  checklist?: string[]
  /** Langkah hanya muncul bila flag ini bernilai true */
  requires?: string
  /** Catatan kebijakan yang dapat disesuaikan */
  note?: string
}
export interface BranchFlag { key: string; question: string; hint: string }
export interface JourneyConfig {
  id: string
  label: string
  description: string
  audience: string
  steps: JourneyStep[]
  flags: BranchFlag[]
}
export type FlagState = Record<string, boolean>
