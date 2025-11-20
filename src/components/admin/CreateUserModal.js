'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'
import { X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export function CreateUserModal({ isOpen, onClose, onCreate }) {
  const [employeeId, setEmployeeId] = useState('')
  const [password, setPassword] = useState('')
  const [storageLimit, setStorageLimit] = useState('5')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await onCreate({ employeeId, password, storageLimit })
      setEmployeeId('')
      setPassword('')
      setStorageLimit('5')
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to create user')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-black/85 via-black/70 to-black/85 backdrop-blur-2xl p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="tm-surface rounded-3xl shadow-card w-full max-w-md border border-white/10"
        >
          <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
            <h2 className="text-xl font-semibold gradient-text">Create New User</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-200 bg-red-500/10 border border-red-400/40 rounded-xl">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="employeeId" className="text-sm font-medium text-white/70">
                Employee ID *
              </label>
              <Input
                id="employeeId"
                type="text"
                placeholder="Enter employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-white/70">
                Password *
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                minLength={6}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="storageLimit" className="text-sm font-medium text-white/70">
                Storage Limit (GB) *
              </label>
              <Input
                id="storageLimit"
                type="number"
                placeholder="e.g., 5, 6, 10"
                value={storageLimit}
                onChange={(e) => setStorageLimit(e.target.value)}
                required
                disabled={loading}
                min="1"
                step="0.1"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create User'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

