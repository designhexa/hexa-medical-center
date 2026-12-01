import { useEffect, useRef, useState, type ReactNode } from 'react'
/** Mount anak hanya ketika wrapper mendekati viewport — dipakai agar 3D tidak dimuat sekaligus di homepage. */
export function LazyMount({ children, rootMargin = '300px', className, fallback }: { children: ReactNode; rootMargin?: string; className?: string; fallback?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (on || !ref.current) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [on, rootMargin])
  return <div ref={ref} className={className}>{on ? children : fallback}</div>
}
