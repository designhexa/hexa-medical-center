export const rupiah = (n: number) => 'Rp ' + n.toLocaleString('id-ID')
export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const
export type Day = (typeof DAYS)[number]
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Map JS getDay() (0=Minggu) ke nama hari Indonesia. */
export const dayName = (d: Date): Day => DAYS[(d.getDay() + 6) % 7]
