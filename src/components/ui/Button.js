'use client'

import { cn } from '@/utils/cn'

export function Button({ children, className, variant = 'default', size = 'default', ...props }) {
  const variants = {
    default:
      'bg-[length:200%_auto] bg-[position:0%_center] bg-[linear-gradient(120deg,#ffb347_0%,#ff6a88_45%,#b14dff_90%)] text-white shadow-glow hover:shadow-[0_25px_45px_rgba(5,9,16,0.65)] hover:bg-[position:100%_center]',
    secondary:
      'bg-[length:200%_auto] bg-[position:0%_center] bg-[linear-gradient(120deg,#2ee6d5_0%,#58b6ff_50%,#b14dff_100%)] text-white hover:bg-[position:100%_center] shadow-glow',
    destructive:
      'bg-[length:200%_auto] bg-[position:0%_center] bg-[linear-gradient(120deg,#ff4d4f_0%,#ff6a88_50%,#ffb347_100%)] text-white hover:bg-[position:100%_center]',
    outline: 'border border-white/20 bg-transparent text-white/80 hover:text-white hover:bg-white/10 backdrop-blur-sm',
    ghost: 'text-white/70 hover:text-white hover:bg-white/10',
  }

  const sizes = {
    default: 'px-4 py-2',
    sm: 'px-3 py-1.5 text-xs',
    lg: 'px-6 py-3',
    icon: 'h-10 w-10',
  }

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black/30 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

