import { create } from 'zustand'

export type MotionPref = 'auto' | 'full' | 'reduced'
interface PrefsState {
  motion: MotionPref
  setMotion: (m: MotionPref) => void
}
const KEY = 'hexa-motion'
const read = (): MotionPref => {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'full' || v === 'reduced' ? v : 'auto'
  } catch {
    return 'auto'
  }
}
export const usePrefs = create<PrefsState>((set) => ({
  motion: read(),
  setMotion: (motion) => {
    try { localStorage.setItem(KEY, motion) } catch { /* storage opsional */ }
    set({ motion })
  },
}))
