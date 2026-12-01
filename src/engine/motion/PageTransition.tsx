import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useReducedMotion } from './useMotionPreference'

/** Transisi halaman singkat (fade + sedikit geser). Tidak menunda konten lebih dari ±350ms. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  if (reduced) return <>{children}</>
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  )
}
