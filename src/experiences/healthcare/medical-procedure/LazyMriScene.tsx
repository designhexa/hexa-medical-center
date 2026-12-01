import { lazy, Suspense } from 'react'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { ViewportSkeleton } from '@/components/shared/Skeleton'
import type { MriSceneProps } from './MriScene'
const Scene = lazy(() => import('./MriScene'))
export function LazyMriScene(p: MriSceneProps & { fallback?: React.ReactNode }) {
  const { fallback, ...rest } = p
  return <ErrorBoundary fallback={fallback ?? <ViewportSkeleton label="3D tidak dapat dimuat" />}><Suspense fallback={<ViewportSkeleton />}><Scene {...rest} /></Suspense></ErrorBoundary>
}
