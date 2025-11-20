'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'
import { Upload, X, Lock, Folder as FolderIcon } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useToast } from '@/components/ui/ToastProvider'

export function UploadModal({ isOpen, onClose, onUpload, currentFolder }) {
  const [files, setFiles] = useState([])
  const [passwords, setPasswords] = useState({})
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState({})
  const { addToast } = useToast()
  const overallProgress =
    files.length > 0
      ? Math.round(
          files.reduce(
            (acc, _, index) => acc + (typeof progress[index] === 'number' ? progress[index] : 0),
            0
          ) / files.length
        )
      : 0

  const onDrop = useCallback((acceptedFiles) => {
    setFiles((prev) => [...prev, ...acceptedFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
  })

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
    setPasswords((prev) => {
      const newPasswords = { ...prev }
      delete newPasswords[index]
      return newPasswords
    })
  }

  const handleUpload = async () => {
    if (files.length === 0) return

    setUploading(true)
    setProgress({})

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const password = passwords[i] || null

        const formData = new FormData()
        formData.append('file', file)
        if (password) {
          formData.append('password', password)
        }
        formData.append('folderId', currentFolder?.id ?? 'root')

        setProgress((prev) => ({ ...prev, [i]: 0 }))

        await onUpload(formData, (progressValue) => {
          setProgress((prev) => ({ ...prev, [i]: progressValue }))
        })

        setProgress((prev) => ({ ...prev, [i]: 100 }))
      }

      setFiles([])
      setPasswords({})
      onClose()
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Upload failed',
        description: error.message || 'Please try again.',
      })
    } finally {
      setUploading(false)
      setProgress({})
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-black/80 via-black/65 to-black/80 backdrop-blur-xl p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="tm-surface relative rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-white/10"
        >
          <AnimatePresence>
            {uploading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/75 backdrop-blur-xl text-center px-6"
              >
                <div className="mb-6 flex flex-col items-center space-y-4">
                  <div className="h-12 w-12 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <div>
                    <p className="text-lg font-semibold tracking-wide text-white">
                      Uploading your files
                    </p>
                    <p className="text-sm text-white/70">
                      Sit tight! We&apos;re securing everything for you.
                    </p>
                  </div>
                </div>

                {files.length > 0 && (
                  <div className="w-full space-y-2">
                    <div className="flex items-center justify-between text-xs text-white/70">
                      <span>Total progress</span>
                      <span>{overallProgress}%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-2 rounded-full transition-all duration-300 bg-[linear-gradient(120deg,#ffb347,#ff6a88,#b14dff)]"
                        style={{ width: `${overallProgress}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-white/50">
                      Please keep this window open. You can close it once we&apos;re done.
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
            <h2 className="text-xl font-semibold gradient-text">Upload Files</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="flex items-center space-x-2 text-sm text-white/70">
              <FolderIcon className="h-4 w-4" />
              <span>
                Destination:{' '}
                <span className="font-medium text-white">
                  {currentFolder?.path || 'Root'}
                </span>
              </span>
            </div>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all bg-white/5 backdrop-blur ${
                isDragActive
                  ? 'border-white/70 bg-white/10 shadow-glow'
                  : 'border-white/30 hover:border-white/70 hover:shadow-glow'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-12 w-12 mx-auto mb-4 text-white/60" />
              <p className="text-sm text-white/70">
                {isDragActive
                  ? 'Drop files here'
                  : 'Drag & drop files here, or click to select'}
              </p>
            </div>

            {files.length > 0 && (
              <div className="space-y-3">
                {files.map((file, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{file.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFile(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Lock className="h-4 w-4 text-muted-foreground" />
                            <label className="text-sm">Password protect (optional)</label>
                          </div>
                          <Input
                            type="password"
                            placeholder="Enter password"
                            value={passwords[index] || ''}
                            onChange={(e) =>
                              setPasswords((prev) => ({
                                ...prev,
                                [index]: e.target.value,
                              }))
                            }
                          />
                        </div>

                        {progress[index] !== undefined && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs text-white/70">
                              <span>Uploading...</span>
                              <span>{progress[index]}%</span>
                            </div>
                            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-2 rounded-full transition-all bg-[linear-gradient(120deg,#ffb347,#ff6a88,#b14dff)]"
                                style={{ width: `${progress[index]}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end space-x-2 p-6 border-t border-white/10 bg-white/5">
            <Button variant="outline" onClick={onClose} disabled={uploading}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={files.length === 0 || uploading}>
              {uploading ? 'Uploading...' : `Upload ${files.length} file(s)`}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

