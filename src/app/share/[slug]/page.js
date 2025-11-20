'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { LoadingIndicator } from '@/components/ui/LoadingIndicator'
import { formatFileSize } from '@/utils/formatFileSize'
import { useToast } from '@/components/ui/ToastProvider'
import { Download, Folder, Lock, ShieldAlert } from 'lucide-react'

export default function SharedFolderPage({ params }) {
  const { slug } = params
  const [folder, setFolder] = useState(null)
  const [folderTitle, setFolderTitle] = useState('Shared folder')
  const [loading, setLoading] = useState(true)
  const [unlocking, setUnlocking] = useState(false)
  const [requiresPassword, setRequiresPassword] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [sessionPassword, setSessionPassword] = useState('')
  const [error, setError] = useState('')
  const { addToast } = useToast()

  const fetchFolder = useCallback(
    async (password) => {
      const usingPassword = typeof password === 'string' && password.length > 0
      try {
        if (usingPassword) {
          setUnlocking(true)
        } else {
          setLoading(true)
        }
        setError('')
        const res = await fetch(`/api/public/folders/${slug}`, {
          method: usingPassword ? 'POST' : 'GET',
          headers: usingPassword
            ? {
                'Content-Type': 'application/json',
              }
            : undefined,
          body: usingPassword ? JSON.stringify({ password }) : undefined,
        })
        const data = await res.json()

        if (!res.ok) {
          if (data.requiresPassword) {
            setRequiresPassword(true)
            setFolder(null)
            if (data.folder?.name) {
              setFolderTitle(data.folder.name)
            }
            return false
          }
          setError(data.error || 'Unable to load folder.')
          setFolder(null)
          return false
        }

        setFolder(data.folder)
        setFolderTitle(data.folder.name)
        setRequiresPassword(false)
        setSessionPassword(usingPassword ? password : '')
        setPasswordInput('')
        return true
      } catch (err) {
        setError('Unable to load folder. Please try again later.')
        setFolder(null)
        return false
      } finally {
        if (usingPassword) {
          setUnlocking(false)
        } else {
          setLoading(false)
        }
      }
    },
    [slug]
  )

  useEffect(() => {
    fetchFolder()
  }, [fetchFolder])

  const handleUnlock = async (event) => {
    event.preventDefault()
    if (!passwordInput.trim()) {
      addToast({
        variant: 'warning',
        title: 'Password required',
        description: 'Enter the password to view this folder.',
      })
      return
    }
    await fetchFolder(passwordInput.trim())
  }

  const handleDownload = async (file) => {
    try {
      const res = await fetch(`/api/public/files/${file.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slug,
          password: sessionPassword || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Unable to prepare download.')
      }

      const link = document.createElement('a')
      link.href = data.downloadUrl
      link.download = data.fileName
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      addToast({
        variant: 'error',
        title: 'Download failed',
        description: err.message || 'Unable to download this file.',
      })
    }
  }

  const files = folder?.files ?? []
  const emptyState = !requiresPassword && folder && files.length === 0

  const heroBackground = useMemo(
    () =>
      'bg-[radial-gradient(circle_at_20%_20%,rgba(255,106,136,0.25),transparent_55%),radial-gradient(circle_at_80%_0%,rgba(91,62,252,0.28),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(46,230,213,0.25),transparent_50%),#050910]',
    []
  )

  return (
    <div className={`min-h-screen ${heroBackground} text-white`}>
      {(loading || unlocking) && (
        <LoadingIndicator fullscreen label={unlocking ? 'Unlocking folder...' : 'Loading shared folder...'} />
      )}
      <div className="relative z-10 mx-auto max-w-3xl px-4 py-12">
        <Card className="border-white/10 bg-white/5 backdrop-blur-xl">
          <CardHeader>
            <p className="text-sm uppercase tracking-wide text-white/60">Shared folder</p>
            <CardTitle className="gradient-text text-3xl">{folderTitle}</CardTitle>
            {folder?.owner?.employeeId && (
              <p className="text-sm text-white/70">Shared by {folder.owner.employeeId}</p>
            )}
            {requiresPassword && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs text-amber-100">
                <Lock className="h-3 w-3" />
                Password protected
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
                <p className="font-medium">Something went wrong</p>
                <p className="text-red-200/80">{error}</p>
                <Button className="mt-3" variant="outline" onClick={() => fetchFolder()}>
                  Try again
                </Button>
              </div>
            )}

            {requiresPassword && !error && (
              <form onSubmit={handleUnlock} className="space-y-4">
                <div>
                  <label className="text-sm text-white/80">Enter the folder password</label>
                  <Input
                    type="password"
                    placeholder="Password required"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    disabled={unlocking}
                    className="mt-2"
                  />
                </div>
                <Button type="submit" disabled={unlocking}>
                  {unlocking ? 'Unlocking...' : 'Unlock folder'}
                </Button>
              </form>
            )}

            {!requiresPassword && !error && folder && (
              <div className="space-y-4">
                {emptyState && (
                  <div className="rounded-2xl border border-white/10 bg-black/30 p-6 text-center text-white/70">
                    <Folder className="mx-auto mb-3 h-10 w-10 opacity-60" />
                    <p>No files are available in this folder yet.</p>
                  </div>
                )}

                {files.length > 0 && (
                  <div className="space-y-3">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/30 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-medium text-white">{file.fileName}</p>
                          <p className="text-sm text-white/60">
                            {formatFileSize(file.fileSize)} •{' '}
                            {new Date(file.uploadedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => handleDownload(file)}
                          className="border-white/30 text-white"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!folder && !requiresPassword && !error && !loading && (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-center text-amber-100">
                <ShieldAlert className="h-8 w-8" />
                <p>This shared link is no longer available.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


