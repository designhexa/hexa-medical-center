import { motion, type Variants } from 'framer-motion'
import type { ElementType, ReactNode } from 'react'
import { useReducedMotion } from './useMotionPreference'

const ease = [0.16, 1, 0.3, 1] as const

interface RevealProps {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'section' | 'li' | 'article' | 'p' | 'span'
  once?: boolean
}
/** Reveal berbasis viewport dengan dukungan reduced-motion. Tidak menyebabkan layout shift (hanya transform + opacity). */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div', once = true }: RevealProps) {
  const reduced = useReducedMotion()
  const Comp = motion[as] as ElementType
  if (reduced) return <Comp className={className}>{children}</Comp>
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </Comp>
  )
}

const maskLine: Variants = {
  hidden: { y: '110%' },
  show: (i: number) => ({ y: '0%', transition: { duration: 1, delay: 0.08 * i, ease } }),
}
/** Text mask reveal: tiap baris naik dari balik mask. `lines` = array baris teks.
 *  Trigger dipasang pada wrapper (bukan pada baris yang di-clip) agar IntersectionObserver bekerja. */
export function MaskReveal({ lines, className, lineClassName, trigger = 'view' }: { lines: ReactNode[]; className?: string; lineClassName?: string; trigger?: 'view' | 'mount' }) {
  const reduced = useReducedMotion()
  const common = reduced ? { initial: 'show' } : trigger === 'mount' ? { initial: 'hidden', animate: 'show' } : { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -8% 0px' } }
  return (
    <motion.span className={className} style={{ display: 'block' }} {...common}>
      {lines.map((l, i) => (
        <span key={i} style={{ display: 'block', overflow: 'hidden', paddingBottom: '0.22em', marginBottom: '-0.22em' }}>
          <motion.span className={lineClassName} style={{ display: 'block' }} variants={maskLine} custom={i}>{l}</motion.span>
        </span>
      ))}
    </motion.span>
  )
}

export function Stagger({ children, className, gap = 0.08 }: { children: ReactNode[]; className?: string; gap?: number }) {
  return (
    <div className={className}>
      {children.map((c, i) => (
        <Reveal key={i} delay={i * gap}>
          {c}
        </Reveal>
      ))}
    </div>
  )
}
