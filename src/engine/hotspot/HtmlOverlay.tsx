import { Html } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { createContext, useContext, useRef, type ComponentProps, type MutableRefObject, type ReactNode } from 'react'

const Ctx = createContext<MutableRefObject<HTMLElement> | null>(null)

/**
 * Html (drei) bawaan menempelkan node ke parent <canvas>, yang bentrok dengan unmount React 19
 * ("removeChild … not a child"). Solusi: semua overlay HTML dirender ke host <div> milik React
 * yang berdampingan dengan canvas, melalui prop `portal`.
 */
export function HtmlOverlay(p: ComponentProps<typeof Html>) {
  const host = useContext(Ctx)
  return <Html portal={host ?? undefined} {...p} />
}

/** Drop-in pengganti <Canvas> yang menyediakan host overlay untuk HotspotMarker / label HTML. */
export function OverlayCanvas({ children, ...props }: ComponentProps<typeof Canvas> & { children?: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  return (
    <div className="relative h-full w-full">
      <Canvas {...props}>
        <Ctx.Provider value={host as MutableRefObject<HTMLElement>}>{children}</Ctx.Provider>
      </Canvas>
      <div ref={host} aria-hidden={false} className="pointer-events-none absolute inset-0 overflow-hidden" />
    </div>
  )
}
