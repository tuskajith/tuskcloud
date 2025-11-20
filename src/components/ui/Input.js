'use client'

import { cn } from '@/utils/cn'

export function Input({ className, type = 'text', ...props }) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-foreground ring-offset-transparent placeholder:text-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black/50 focus-visible:bg-white/10 transition disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    />
  )
}

