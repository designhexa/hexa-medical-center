/** Konfigurasi sebuah scene scroll-driven. Tidak ada ketergantungan ke domain rumah sakit. */
export interface SceneConfig {
  id: string
  /** Label aksesibel (aria-label) */
  label: string
  /** Panjang scroll dalam satuan vh (hanya untuk scene pinned) */
  scrollLength?: number
  pinned?: boolean
}
