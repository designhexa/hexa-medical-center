import { useEffect, useState } from 'react'
import { usePrefs } from '@/stores/prefs'

/** Menggabungkan preferensi sistem (prefers-reduced-motion) dan pilihan manual pengguna. */
export function useReducedMotion(): boolean {
  const pref = usePrefs((s) => s.motion)
  const [sys, setSys] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setSys(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  if (pref === 'reduced') return true
  if (pref === 'full') return false
  return sys
}

/** Sinkronkan atribut data-motion pada <html> agar CSS ikut menghormati preferensi. */
export function useMotionAttribute() {
  const pref = usePrefs((s) => s.motion)
  useEffect(() => {
    document.documentElement.dataset.motion = pref === 'auto' ? 'auto' : pref
  }, [pref])
}
