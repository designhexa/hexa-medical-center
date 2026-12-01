import { cn } from '@/utils/cn'
export const Skeleton = ({ className }: { className?: string }) => <div aria-hidden className={cn('skeleton rounded-2xl', className)} />
export function ViewportSkeleton({ label = 'Memuat pengalaman 3D…', className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn('skeleton grid h-full min-h-[320px] w-full place-items-center rounded-[inherit]', className)}>
      <span className="rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-teal-deep">{label}</span>
    </div>
  )
}
