import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { useReducedMotion } from './useMotionPreference'

/** Parallax halus: konten bergerak sebesar ±`amount` px relatif terhadap scroll. */
export function Parallax({ children, amount = 40, className }: { children: ReactNode; amount?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [amount, -amount])
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y: reduced ? 0 : y, willChange: 'transform' }}>{children}</motion.div>
    </div>
  )
}
