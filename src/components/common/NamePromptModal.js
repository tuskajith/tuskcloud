'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function NamePromptModal({
  isOpen,
  title = 'Enter name',
  description,
  placeholder = 'Type here...',
  confirmLabel = 'Save',
  defaultValue = '',
  inputType = 'text',
  inputProps = {},
  helperText,
  emptyErrorMessage = 'Name is required',
  trimValue = true,
  validator,
  onSubmit,
  onClose,
}) {
  const [value, setValue] = useState(defaultValue)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setValue(defaultValue || '')
      setError('')
      setLoading(false)
    }
  }, [isOpen, defaultValue])

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    const preparedValue = trimValue ? value.trim() : value
    if (!preparedValue) {
      setError(emptyErrorMessage)
      return
    }

    if (validator) {
      const validationError = validator(preparedValue)
      if (validationError) {
        setError(validationError)
        return
      }
    }

    try {
      setLoading(true)
      setError('')
      await onSubmit(preparedValue)
      setValue('')
      onClose()
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-black/85 via-black/70 to-black/85 backdrop-blur-2xl p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="tm-surface w-full max-w-md rounded-3xl border border-white/10 p-6 shadow-card backdrop-blur-2xl"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold gradient-text">{title}</h2>
              {description && <p className="mt-1 text-sm text-white/70">{description}</p>}
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} disabled={loading}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70">Name</label>
              <Input
                type={inputType}
                autoFocus
                placeholder={placeholder}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                disabled={loading}
                {...inputProps}
              />
              {helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
            </div>

            {error && (
              <div className="rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-sm text-red-200">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : confirmLabel}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}


