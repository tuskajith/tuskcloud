'use client'

import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatFileSize } from '@/utils/formatFileSize'
import { format } from 'date-fns'
import { Download, Trash2, Lock, Share2 } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/components/ui/ToastProvider'

export function FileCard({
  file,
  onDownload,
  onDelete,
  onShare,
  selectable = false,
  selected = false,
  onSelectChange,
}) {
  const [showPasswordInput, setShowPasswordInput] = useState(false)
  const [password, setPassword] = useState('')
  const [processingAction, setProcessingAction] = useState(null)
  const { addToast } = useToast()

  const requiresPassword = file.passwordHash && !password

  const handleAction = async (action) => {
    if (requiresPassword) {
      setShowPasswordInput(true)
      return
    }

    setProcessingAction(action)
    try {
      if (action === 'download') {
        await onDownload?.(file.id, password)
      } else if (action === 'share') {
        await onShare?.(file.id, password)
      }
      setShowPasswordInput(false)
      setPassword('')
    } catch (error) {
      addToast({
        variant: 'error',
        title: `${action === 'share' ? 'Share' : 'Download'} failed`,
        description: error.message || `Unable to ${action} file.`,
      })
    } finally {
      setProcessingAction(null)
    }
  }

  const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) return '🖼️'
    if (fileType.startsWith('video/')) return '🎥'
    if (fileType.startsWith('audio/')) return '🎵'
    if (fileType.includes('pdf')) return '📄'
    if (fileType.includes('word')) return '📝'
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return '📊'
    return '📁'
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1 min-w-0">
            {selectable && (
              <input
                type="checkbox"
                checked={selected}
                onChange={(e) => onSelectChange?.(file.id, e.target.checked)}
                className="mt-1 h-4 w-4"
              />
            )}
            <div className="text-3xl flex-shrink-0">{getFileIcon(file.fileType)}</div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium truncate">{file.fileName}</h3>
              <div className="flex items-center space-x-4 mt-1 text-sm text-muted-foreground">
                <span>{formatFileSize(file.fileSize)}</span>
                <span>•</span>
                <span>{format(new Date(file.uploadedAt), 'MMM d, yyyy')}</span>
                {file.passwordHash && (
                  <>
                    <span>•</span>
                    <span className="flex items-center">
                      <Lock className="h-3 w-3 mr-1" />
                      Protected
                    </span>
                  </>
                )}
              </div>
              {showPasswordInput && (
                <div className="mt-3 space-y-2">
                  <Input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAction('download')
                      }
                    }}
                  />
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2 ml-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleAction('download')}
              disabled={processingAction !== null}
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => handleAction('share')}
              disabled={processingAction !== null}
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onDelete(file.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

