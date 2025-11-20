'use client'

import { createContext, useContext, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/utils/cn'

const ToastContext = createContext(null)

const VARIANTS = {
  default: 'bg-card/90 text-card-foreground border border-border',
  success: 'bg-emerald-500/90 text-white',
  error: 'bg-red-500/90 text-white',
  warning: 'bg-amber-500/90 text-white',
  info: 'bg-blue-500/90 text-white',
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((toast) => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, duration: 4000, variant: 'default', ...toast }])
    return id
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ addToast, dismissToast }}>
      {children}
      <div className="pointer-events-none fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6">
        <div className="flex w-full max-w-sm flex-col space-y-3">
          <AnimatePresence initial={false}>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={cn(
                  'pointer-events-auto relative overflow-hidden rounded-xl shadow-xl backdrop-blur supports-[backdrop-filter]:bg-background/70',
                  VARIANTS[toast.variant] || VARIANTS.default
                )}
              >
                <div className="flex items-start space-x-3 p-4">
                  <div className="flex-1">
                    {toast.title && <p className="font-semibold">{toast.title}</p>}
                    {toast.description && (
                      <p className="text-sm opacity-90">{toast.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => dismissToast(toast.id)}
                    className="rounded-full p-1 text-current/70 transition hover:bg-black/10 hover:text-current"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: 0 }}
                  transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                  className="absolute inset-x-0 bottom-0 h-1 bg-white/40"
                  onAnimationComplete={() => dismissToast(toast.id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return ctx
}

