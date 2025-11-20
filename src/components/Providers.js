'use client'

import { ThemeProvider } from './ThemeProvider'
import { ToastProvider } from '@/components/ui/ToastProvider'

export function Providers({ children }) {
  return (
    <ThemeProvider>
      <ToastProvider>{children}</ToastProvider>
    </ThemeProvider>
  )
}

