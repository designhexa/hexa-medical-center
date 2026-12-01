import { cn } from '@/utils/cn'
import type { HTMLAttributes } from 'react'
export function Badge({ className, tone = 'mint', ...p }: HTMLAttributes<HTMLSpanElement> & { tone?: 'mint' | 'dark' | 'alert' | 'outline' }) {
  const t = { mint: 'bg-mint text-teal-deep', dark: 'bg-teal-deep text-white', alert: 'bg-alert-soft text-alert', outline: 'border border-teal-deep/20 text-teal-deep' }[tone]
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold', t, className)} {...p} />
}
