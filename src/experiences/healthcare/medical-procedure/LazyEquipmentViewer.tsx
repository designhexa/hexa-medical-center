import { lazy, Suspense } from 'react'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { ViewportSkeleton } from '@/components/shared/Skeleton'
import type { EquipmentKind } from './EquipmentViewer'
const V = lazy(() => import('./EquipmentViewer'))
export function LazyEquipmentViewer(p: { kind: EquipmentKind; reduced: boolean }) {
  return <ErrorBoundary fallback={<ViewportSkeleton label="3D tidak dapat dimuat" />}><Suspense fallback={<ViewportSkeleton />}><V {...p} /></Suspense></ErrorBoundary>
}
