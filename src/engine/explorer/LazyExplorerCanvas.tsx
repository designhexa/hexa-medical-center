import { lazy, Suspense } from 'react'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { ViewportSkeleton } from '@/components/shared/Skeleton'
import type { ExplorerCanvasProps } from './ExplorerCanvas'

const Canvas3D = lazy(() => import('./ExplorerCanvas'))
/** Dynamic import untuk 3D — bundle three/r3f hanya diunduh saat viewport benar-benar dibutuhkan. */
export function LazyExplorerCanvas(p: ExplorerCanvasProps & { fallback?: React.ReactNode }) {
  const { fallback, ...rest } = p
  return (
    <ErrorBoundary fallback={fallback ?? <ViewportSkeleton label="3D tidak dapat dimuat — gunakan tampilan 2D." />}>
      <Suspense fallback={<ViewportSkeleton />}><Canvas3D {...rest} /></Suspense>
    </ErrorBoundary>
  )
}
