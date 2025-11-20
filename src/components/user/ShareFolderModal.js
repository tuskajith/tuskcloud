'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Link as LinkIcon, Copy, Check, Globe, Shield } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/ToastProvider'

export function ShareFolderModal({ folder, isOpen, onClose, onUpdated }) {
  const [enableSharing, setEnableSharing] = useState(folder?.isPublic ?? false)
  const [password, setPassword] = useState('')
  const [removePassword, setRemovePassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [origin, setOrigin] = useState('')
  const [copied, setCopied] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin)
    }
  }, [])

  useEffect(() => {
    if (folder) {
      setEnableSharing(folder.isPublic)
      setPassword('')
      setRemovePassword(false)
      setCopied(false)
    }
  }, [folder])

  useEffect(() => {
    if (!enableSharing) {
      setPassword('')
      setRemovePassword(false)
    }
  }, [enableSharing])

  const shareUrl = useMemo(() => {
    if (!folder?.shareSlug || !origin) return ''
    return `${origin}/share/${folder.shareSlug}`
  }, [folder?.shareSlug, origin])

  if (!isOpen || !folder) return null

  const handleCopy = async () => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      addToast({
        variant: 'success',
        title: 'Link copied',
        description: 'Public link copied to clipboard.',
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Unable to copy',
        description: 'Copy the link manually.',
      })
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = { enable: enableSharing }
      if (enableSharing) {
        if (password.trim()) {
          payload.password = password.trim()
        } else if (removePassword) {
          payload.removePassword = true
        }
      }

      const res = await fetch(`/api/folders/${folder.id}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Unable to update sharing preferences')
      }

      onUpdated?.(data.folder)
      addToast({
        variant: 'success',
        title: enableSharing ? 'Folder shared' : 'Sharing disabled',
        description: enableSharing
          ? 'Anyone with the link can view this folder.'
          : 'Public access has been revoked.',
      })
      setPassword('')
      setRemovePassword(false)
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Update failed',
        description: error.message || 'Unable to update sharing preferences.',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-2xl p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="tm-surface w-full max-w-lg rounded-3xl border border-white/10 p-6 shadow-card backdrop-blur-2xl"
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Sharing settings for</p>
              <h2 className="text-xl font-semibold text-white">{folder.name}</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} disabled={saving}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {enableSharing ? (
                    <Globe className="h-5 w-5 text-emerald-300" />
                  ) : (
                    <Shield className="h-5 w-5 text-white/60" />
                  )}
                  <div>
                    <p className="font-medium text-white">Public link</p>
                    <p className="text-sm text-white/70">
                      {enableSharing ? 'Anyone with the link can view files.' : 'Link is disabled.'}
                    </p>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-sm">
                  <span className="text-white/80">Enable</span>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-white/30 bg-transparent"
                    checked={enableSharing}
                    onChange={(e) => setEnableSharing(e.target.checked)}
                    disabled={saving}
                  />
                </label>
              </div>

              {enableSharing && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-2">
                    <LinkIcon className="h-4 w-4 text-white/60" />
                    <Input readOnly value={shareUrl} placeholder="Link will appear after saving" />
                    <Button type="button" size="icon" variant="ghost" onClick={handleCopy} disabled={!shareUrl}>
                      {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-white/70">
                    {folder.shareSlug ? 'Share this link with viewers.' : 'Save changes to generate a link.'}
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-white/70" />
                <div>
                  <p className="font-medium text-white">Password protection</p>
                  <p className="text-sm text-white/70">
                    {folder.hasPassword ? 'Password required for viewers.' : 'Optional password for extra security.'}
                  </p>
                </div>
              </div>
              <Input
                type="password"
                placeholder={
                  folder.hasPassword ? 'Enter new password (leave blank to keep current)' : 'Set password (optional)'
                }
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (removePassword) setRemovePassword(false)
                }}
                disabled={!enableSharing || saving}
              />
              <div className="flex justify-between text-xs text-white/60">
                <span>Leave empty to keep existing password.</span>
                <button
                  type="button"
                  className="text-rose-200 hover:text-rose-100 disabled:text-white/30"
                  disabled={!enableSharing || !folder.hasPassword || saving}
                  onClick={() => {
                    setPassword('')
                    setRemovePassword(true)
                  }}
                >
                  Remove password
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}


