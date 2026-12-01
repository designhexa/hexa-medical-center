import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import { motion, useMotionValue, type MotionValue } from 'framer-motion'
import { ensureGsap } from '../motion/gsap'
import { useReducedMotion } from '../motion/useMotionPreference'
import type { SceneConfig } from './types'

const SceneCtx = createContext<MotionValue<number> | null>(null)
/** Progress scroll (0..1) milik scene terdekat. Dalam mode reduced-motion selalu 1 (keadaan akhir yang lengkap). */
export function useSceneProgress(): MotionValue<number> {
  const v = useContext(SceneCtx)
  if (!v) throw new Error('useSceneProgress harus dipakai di dalam <SceneSection>')
  return v
}

interface Props extends SceneConfig {
  children: ReactNode
  className?: string
  stageClassName?: string
}

/**
 * Scene Engine — unit dasar storytelling.
 * Scene `pinned` memakai CSS `position: sticky` (scroll tetap native, tanpa scroll hijacking);
 * ScrollTrigger hanya membaca progress dan menuliskannya ke MotionValue.
 */
export function SceneSection({ id, label, scrollLength = 250, pinned = true, children, className, stageClassName }: Props) {
  const reduced = useReducedMotion()
  const wrapRef = useRef<HTMLElement>(null)
  const progress = useMotionValue(reduced || !pinned ? 1 : 0)
  const isPinned = pinned && !reduced

  useEffect(() => {
    if (!isPinned || !wrapRef.current) { progress.set(1); return }
    const { ScrollTrigger } = ensureGsap()
    const st = ScrollTrigger.create({
      trigger: wrapRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => progress.set(self.progress),
      onRefresh: (self) => progress.set(self.progress),
    })
    return () => st.kill()
  }, [isPinned, progress])

  return (
    <SceneCtx.Provider value={progress}>
      <section
        ref={wrapRef}
        id={id}
        aria-label={label}
        data-scene={id}
        className={className}
        style={isPinned ? { height: `${scrollLength}vh`, position: 'relative' } : undefined}
      >
        <motion.div
          className={stageClassName}
          style={isPinned ? { position: 'sticky', top: 0, height: '100svh', overflow: 'hidden' } : undefined}
        >
          {children}
        </motion.div>
      </section>
    </SceneCtx.Provider>
  )
}
