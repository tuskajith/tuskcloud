'use client'

import { cn } from '@/utils/cn'

export function Card({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'tm-surface rounded-2xl text-card-foreground shadow-card relative overflow-hidden',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className, ...props }) {
  return (
    <div
      className={cn('relative z-10 flex flex-col space-y-1.5 p-6', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, className, ...props }) {
  return (
    <h3
      className={cn('text-2xl font-semibold leading-none tracking-tight gradient-text', className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({ children, className, ...props }) {
  return (
    <p
      className={cn('text-sm text-muted-foreground/80', className)}
      {...props}
    >
      {children}
    </p>
  )
}

export function CardContent({ children, className, ...props }) {
  return (
    <div className={cn('relative z-10 p-6 ', className)} {...props}>
      {children}
    </div>
  )
}

