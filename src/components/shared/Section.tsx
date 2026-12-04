import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Reveal, MaskReveal } from '@/engine/motion'

export function SectionHeading({ eyebrow, title, lead, dark, align = 'left', className }: { eyebrow?: string; title: string[]; lead?: ReactNode; dark?: boolean; align?: 'left' | 'center'; className?: string }) {
  return (
    <header className={cn(align === 'center' && 'mx-auto text-center', 'max-w-3xl', dark && 'on-dark', className)}>
      {eyebrow && <Reveal><p className="eyebrow mb-4">{eyebrow}</p></Reveal>}
      <h2 className={cn('display-lg', dark ? 'text-white' : 'text-teal-deep')}><MaskReveal lines={title} /></h2>
      {lead && <Reveal delay={0.15}><p className={cn('mt-5 text-lg', dark ? 'text-white/75' : 'text-ink/70')}>{lead}</p></Reveal>}
    </header>
  )
}
export function Disclaimer({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('rounded-2xl border border-teal/15 bg-mint/70 px-4 py-3 text-sm text-teal-deep/85', className)}><strong className="font-semibold">Catatan: </strong>{children}</p>
}
export function PageHero({ eyebrow, title, lead, children, compact, nav }: { eyebrow: string; title: string[]; lead?: string; children?: ReactNode; compact?: boolean; /** navigasi di atas judul, mis. sebelumnya/berikutnya */ nav?: ReactNode }) {
  return (
    <header className={cn('relative overflow-hidden bg-teal-deep text-white on-dark', compact ? 'pb-8 pt-28 md:pb-10 md:pt-32' : 'pb-14 pt-32 md:pb-20 md:pt-40')}>
      <div aria-hidden className="pointer-events-none absolute -right-40 top-0 h-[34rem] w-[34rem] rounded-full border border-sage/15" />
      <div aria-hidden className="pointer-events-none absolute -right-10 top-24 h-[22rem] w-[22rem] rounded-full border border-sage/10" />
      <div className="container-x relative">
        {nav && <div className="mb-8">{nav}</div>}
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h1 className={cn(compact ? 'display-md' : 'display-lg', 'max-w-4xl')}><MaskReveal lines={title} trigger="mount" /></h1>
        {lead && <p className="mt-5 max-w-2xl text-lg text-white/75">{lead}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </header>
  )
}
