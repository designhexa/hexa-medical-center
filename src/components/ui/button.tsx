import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from '@radix-ui/react-slot'
import { Link, type LinkProps } from 'react-router-dom'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-display font-semibold transition-all duration-300 ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] select-none',
  {
    variants: {
      variant: {
        primary: 'bg-teal text-white hover:bg-teal-deep shadow-[0_10px_28px_-10px_rgba(8,127,131,.7)]',
        dark: 'bg-teal-deep text-white hover:bg-ink',
        ghost: 'border border-teal-deep/20 text-teal-deep hover:bg-mint',
        light: 'bg-white text-teal-deep hover:bg-mint',
        glass: 'border border-white/40 bg-white/10 text-white hover:bg-white/20 backdrop-blur',
        alert: 'bg-alert text-white hover:bg-[#a42b23]',
        soft: 'bg-mint text-teal-deep hover:bg-sage',
      },
      size: { sm: 'h-9 px-4 text-sm', md: 'h-11 px-6 text-[0.95rem]', lg: 'h-14 px-8 text-base', icon: 'h-10 w-10' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean }
export const Button = forwardRef<HTMLButtonElement, BtnProps>(({ className, variant, size, asChild, ...p }, ref) => {
  const C = asChild ? Slot : 'button'
  return <C ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...p} />
})
Button.displayName = 'Button'

export function LinkButton({ className, variant, size, ...p }: LinkProps & VariantProps<typeof buttonVariants>) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...p} />
}
