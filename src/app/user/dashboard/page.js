'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { StorageMeter } from '@/components/user/StorageMeter'
import { FileCard } from '@/components/user/FileCard'
import { UploadModal } from '@/components/user/UploadModal'
import { NamePromptModal } from '@/components/common/NamePromptModal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { ThemeToggle } from '@/components/ThemeToggle'
import { SidebarNav } from '@/components/layout/SidebarNav'
import {
  Upload,
  LogOut,
  ArrowUpDown,
  FolderPlus,
  Folder,
  Trash2,
  LayoutDashboard,
  FolderOpen,
  Share2,
  Lock,
  Search,
} from 'lucide-react'
import { formatFileSize } from '@/utils/formatFileSize'
import { cn } from '@/utils/cn'
import { useToast } from '@/components/ui/ToastProvider'
import { LoadingIndicator } from '@/components/ui/LoadingIndicator'
import { motion } from 'framer-motion'
import { ShareFolderModal } from '@/components/user/ShareFolderModal'

export default function UserDashboard() {
  const [user, setUser] = useState(null)
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [filesLoading, setFilesLoading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showFolderModal, setShowFolderModal] = useState(false)
  const [sortBy, setSortBy] = useState('uploadedAt')
  const [sortOrder, setSortOrder] = useState('desc')
  const [folders, setFolders] = useState([])
  const [currentFolderId, setCurrentFolderId] = useState(null)
  const [selectedFileIds, setSelectedFileIds] = useState([])
  const [shareModalFolder, setShareModalFolder] = useState(null)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isDownloading, setIsDownloading] = useState(false)
  const [recentFiles, setRecentFiles] = useState([])
  const [recentSearch, setRecentSearch] = useState('')
  const [recentLoading, setRecentLoading] = useState(false)
  const [fileSearch, setFileSearch] = useState('')
  const [fileSearchQuery, setFileSearchQuery] = useState('')
  const router = useRouter()
  const { addToast } = useToast()

  const currentFolder = useMemo(
    () => folders.find((folder) => folder.id === currentFolderId) || null,
    [folders, currentFolderId]
  )

  const userTabs = useMemo(
    () => [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'Overview & usage stats',
        icon: LayoutDashboard,
      },
      {
        id: 'files',
        label: 'File Manager',
        description: 'Folders & uploads',
        icon: FolderOpen,
      },
      {
        id: 'recent',
        label: 'Recent Files',
        description: 'Latest uploads & quick search',
        icon: Upload,
      },
    ],
    []
  )

  const breadcrumbTrail = useMemo(() => {
    if (!currentFolder) return []
    const trail = []
    let folder = currentFolder
    while (folder) {
      trail.unshift(folder)
      folder = folders.find((f) => f.id === folder.parentId) || null
    }
    return trail
  }, [currentFolder, folders])

  const childFolders = useMemo(() => {
    const parentId = currentFolder?.id ?? null
    return folders.filter((folder) => (folder.parentId ?? null) === parentId)
  }, [folders, currentFolder])

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/verify')
      const data = await res.json()

      if (!data.user || data.user.role === 'admin') {
        router.push('/login')
        return
      }

      setUser(data.user)
    } catch (error) {
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }, [router])

  const fetchFiles = useCallback(async (forceFolderId = null) => {
    setFilesLoading(true)
    try {
      const targetFolderId = forceFolderId !== null ? forceFolderId : currentFolderId
      const folderParam = targetFolderId ? `&folderId=${targetFolderId}` : '&folderId=root'
      const searchParam = fileSearchQuery ? `&search=${encodeURIComponent(fileSearchQuery)}` : ''
      const res = await fetch(`/api/files?sortBy=${sortBy}&order=${sortOrder}${folderParam}${searchParam}`)
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch files')
      }
      setFiles(data.files || [])
      setSelectedFileIds([])
    } catch (error) {
      console.error('Error fetching files:', error)
      addToast({
        variant: 'error',
        title: 'Failed to fetch files',
        description: error.message || 'Unable to load files',
      })
    } finally {
      setFilesLoading(false)
    }
  }, [currentFolderId, sortBy, sortOrder, fileSearchQuery, addToast])

  const fetchRecentFiles = useCallback(
    async (searchTerm = '') => {
      setRecentLoading(true)
      try {
        const params = new URLSearchParams({
          sortBy: 'uploadedAt',
          order: 'desc',
          limit: '7',
        })
        if (searchTerm.trim()) {
          params.append('search', searchTerm.trim())
        }
        const res = await fetch(`/api/files?${params.toString()}`)
        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch recent files')
        }
        setRecentFiles(data.files || [])
      } catch (error) {
        console.error('Error fetching recent files:', error)
        addToast({
          variant: 'error',
          title: 'Failed to fetch recent files',
          description: error.message || 'Unable to load recent files',
        })
      } finally {
        setRecentLoading(false)
      }
    },
    [addToast]
  )

  const fetchFolders = useCallback(async () => {
    try {
      const res = await fetch('/api/folders')
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch folders')
      }
      setFolders(data.folders || [])
    } catch (error) {
      console.error('Error fetching folders:', error)
    }
  }, [])

  const handleFolderShareUpdated = useCallback((updatedFolder) => {
    setFolders((prev) =>
      prev.map((folder) => (folder.id === updatedFolder.id ? { ...folder, ...updatedFolder } : folder))
    )
    setShareModalFolder(updatedFolder)
  }, [])

  useEffect(() => {
    checkAuth()
    fetchFolders()
  }, [checkAuth, fetchFolders])

  useEffect(() => {
    const handler = setTimeout(() => {
      setFileSearchQuery(fileSearch.trim())
    }, 300)
    return () => clearTimeout(handler)
  }, [fileSearch])

  useEffect(() => {
    if (user) {
      fetchFiles()
    }
  }, [fetchFiles, user])

  useEffect(() => {
    if (!user || activeTab !== 'recent') return
    const handler = setTimeout(() => {
      fetchRecentFiles(recentSearch)
    }, 300)
    return () => clearTimeout(handler)
  }, [user, activeTab, recentSearch, fetchRecentFiles])

  const handleUpload = async (formData, onProgress) => {
    const fileField = formData.get('file')
    try {
      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100
          onProgress(percentComplete)
        }
      })

      return new Promise((resolve, reject) => {
        xhr.addEventListener('load', async () => {
          if (xhr.status === 200) {
            // Wait a bit to ensure database is updated
            await new Promise(resolve => setTimeout(resolve, 300))
            // Fetch files for the current folder
            await fetchFiles(currentFolderId)
            await checkAuth() // Refresh user data to update storage
            addToast({
              variant: 'success',
              title: 'Upload complete',
              description: `${fileField?.name || 'File'} uploaded successfully.`,
            })
            resolve()
          } else {
            const error = JSON.parse(xhr.responseText)
            reject(new Error(error.error || 'Upload failed'))
          }
        })

        xhr.addEventListener('error', () => {
          reject(new Error('Upload failed'))
        })

        xhr.open('POST', '/api/files')
        xhr.send(formData)
      })
    } catch (error) {
      throw error
    }
  }

  const handleDownload = async (fileId, password) => {
    setIsDownloading(true)
    try {
      const url = password
        ? `/api/files/${fileId}?password=${encodeURIComponent(password)}`
        : `/api/files/${fileId}`

      const res = await fetch(url)
      const data = await res.json()

      if (!res.ok) {
        if (data.requiresPassword) {
          throw new Error('Password required')
        }
        throw new Error(data.error || 'Download failed')
      }

      // Directly open the signed URL in a new tab/window for download
      const a = document.createElement('a')
      a.href = data.downloadUrl
      a.download = data.fileName
      a.target = '_blank'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)

      await fetchFiles(currentFolderId) // Refresh file list
    } catch (error) {
      throw error
    } finally {
      setIsDownloading(false)
    }
  }

  const handleDelete = async (fileId) => {
    if (!confirm('Are you sure you want to delete this file?')) return

    try {
      const res = await fetch(`/api/files/${fileId}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Delete failed')
      }

      await fetchFiles(currentFolderId)
      await checkAuth() // Refresh user data to update storage
      addToast({
        variant: 'success',
        title: 'File deleted',
        description: 'Your file has been removed.',
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Delete failed',
        description: error.message || 'Unable to delete file',
      })
    }
  }

  const handleShare = async (fileId, password) => {
    const url = password
      ? `/api/files/${fileId}?password=${encodeURIComponent(password)}`
      : `/api/files/${fileId}`

    const res = await fetch(url)
    const data = await res.json()

    if (!res.ok) {
      if (data.requiresPassword) {
        throw new Error('Password required')
      }
      throw new Error(data.error || 'Unable to generate share link')
    }

    try {
      await navigator.clipboard.writeText(data.downloadUrl)
      addToast({
        variant: 'success',
        title: 'Link copied',
        description: 'Shareable link copied to clipboard.',
      })
    } catch (error) {
      addToast({
        variant: 'warning',
        title: 'Clipboard blocked',
        description: 'Copy this link manually: ' + data.downloadUrl,
      })
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
  }

  const handleOpenFolder = (folderId) => {
    const newFolderId = folderId === null ? null : folderId
    setCurrentFolderId(newFolderId)
    // Force fetch files for the new folder immediately
    fetchFiles(newFolderId)
  }

  const handleCreateFolder = async (name) => {
    if (!name) return
    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          parentId: currentFolder?.id ?? null,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create folder')
      }

      setFolders((prev) => [...prev, { ...data.folder, hasPassword: false }])
      setCurrentFolderId(data.folder.id)
      // Fetch files for the new folder
      await fetchFiles(data.folder.id)
      addToast({
        variant: 'success',
        title: 'Folder created',
        description: `"${data.folder.name}" is ready.`,
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Folder creation failed',
        description: error.message || 'Unable to create folder',
      })
    }
  }

  const handleDeleteCurrentFolder = async () => {
    if (!currentFolder) return
    if (!confirm(`Delete folder "${currentFolder.name}"? Folder must be empty.`)) {
      return
    }

    try {
      const res = await fetch(`/api/folders/${currentFolder.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete folder')
      }
      const newFolderId = currentFolder.parentId ?? null
      setCurrentFolderId(newFolderId)
      await fetchFolders()
      await fetchFiles(newFolderId)
      addToast({
        variant: 'success',
        title: 'Folder deleted',
        description: 'Folder removed successfully.',
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Delete failed',
        description: error.message || 'Unable to delete folder',
      })
    }
  }

  const handleDeleteFolder = async (folder) => {
    if (!confirm(`Delete folder "${folder.name}"? Folder must be empty.`)) {
      return
    }

    try {
      const res = await fetch(`/api/folders/${folder.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete folder')
      }
      const newFolderId = currentFolderId === folder.id ? (folder.parentId ?? null) : currentFolderId
      if (currentFolderId === folder.id) {
        setCurrentFolderId(newFolderId)
      }
      await fetchFolders()
      await fetchFiles(newFolderId)
      addToast({
        variant: 'success',
        title: 'Folder deleted',
        description: 'Folder removed successfully.',
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Delete failed',
        description: error.message || 'Unable to delete folder',
      })
    }
  }

  const handleSelectFile = (fileId, checked) => {
    setSelectedFileIds((prev) => {
      if (checked) {
        return prev.includes(fileId) ? prev : [...prev, fileId]
      }
      return prev.filter((id) => id !== fileId)
    })
  }

  const handleSelectAll = () => {
    if (selectedFileIds.length === files.length) {
      setSelectedFileIds([])
    } else {
      setSelectedFileIds(files.map((file) => file.id))
    }
  }

  const handleDeleteSelected = async () => {
    if (selectedFileIds.length === 0) return
    if (!confirm(`Delete ${selectedFileIds.length} selected file(s)?`)) {
      return
    }

    try {
      for (const id of selectedFileIds) {
        const res = await fetch(`/api/files/${id}`, { method: 'DELETE' })
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || 'Failed to delete a file')
        }
      }
      setSelectedFileIds([])
      await fetchFiles(currentFolderId)
      await checkAuth()
      addToast({
        variant: 'success',
        title: 'Files deleted',
        description: 'Selected files have been removed.',
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Bulk delete failed',
        description: error.message || 'Unable to delete selected files',
      })
    }
  }

  const hasSelection = selectedFileIds.length > 0
  const availableStorage = user ? Math.max(user.storageLimit - user.storageUsed, 0) : 0

  const motionProps = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.45, delay },
  })

  const renderDashboardContent = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          {...motionProps(0)}
          className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-xl backdrop-blur"
        >
          <StorageMeter storageUsed={user.storageUsed} storageLimit={user.storageLimit} />
        </motion.div>
        <motion.div {...motionProps(0.1)} className="lg:col-span-2">
          <Card className="border-white/10 bg-transparent shadow-2xl backdrop-blur">
            <CardHeader>
              <CardTitle className="!text-xl font-semibold">Usage Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Files in current folder', value: files.length },
                  { label: 'Storage Used', value: formatFileSize(user.storageUsed) },
                  { label: 'Available Storage', value: formatFileSize(availableStorage) },
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    {...motionProps(0.15 + index * 0.05)}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-inner"
                  >
                    <p className="text-sm text-white/70">{stat.label}</p>
                    <p className="text-2xl font-bold gradient-text">{stat.value}</p>
                  </motion.div>
                ))}
              </div>
              <p className="mt-6 text-sm text-white/70">
                Switch to the File Manager tab to organize folders, upload, share, or delete files.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )

  const renderFileManagerContent = () => (
    <div className="space-y-8">
      <motion.div {...motionProps(0)}>
        <Card className="border-white/10 bg-gradient-to-br from-white/10 to-transparent backdrop-blur">
          <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-white/70">Current Folder</p>
              <p className="text-xl font-semibold gradient-text">
                {currentFolder?.path || 'Root'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={() => setShowFolderModal(true)} className="border-white/30 text-white">
                <FolderPlus className="h-4 w-4 mr-2" />
                New Folder
              </Button>
              {currentFolder && (
                <Button variant="outline" onClick={handleDeleteCurrentFolder} className="border-white/30 text-white">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Folder
                </Button>
              )}
              <Button onClick={() => setShowUploadModal(true)}>
                <Upload className="h-4 w-4 mr-2" />
                Upload Files
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div {...motionProps(0.05)}>
        <Card className="border-white/10 bg-white/5 backdrop-blur">
          <CardHeader className="space-y-4">
            <div className="flex items-center justify-between">
              <CardTitle>My Files</CardTitle>
              <div className="flex items-center space-x-2">
                {['uploadedAt', 'fileSize', 'fileType'].map((field) => (
                  <Button
                    key={field}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSort(field)}
                    className={cn(
                      'border-white/30 text-white',
                      sortBy === field && 'bg-white/10'
                    )}
                  >
                    <ArrowUpDown className="h-4 w-4 mr-2" />
                    {field === 'uploadedAt' ? 'Date' : field === 'fileSize' ? 'Size' : 'Type'}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-white/70">
              <button
                onClick={() => handleOpenFolder(null)}
                className={cn(
                  'font-medium transition-colors',
                  currentFolder ? 'text-white/60 hover:text-white' : 'text-white'
                )}
              >
                Root
              </button>
              {breadcrumbTrail.map((folder, index) => (
                <div key={folder.id} className="flex items-center space-x-2">
                  <span className="text-white/40">/</span>
                  <button
                    onClick={() => handleOpenFolder(folder.id)}
                    className={cn(
                      'font-medium transition-colors',
                      index === breadcrumbTrail.length - 1
                        ? 'text-white'
                        : 'text-white/60 hover:text-white'
                    )}
                  >
                    {folder.name}
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <Input
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  placeholder="Search files by name"
                  className="pl-10 bg-white/5 border-white/30 text-white placeholder:text-white/60"
                />
              </div>
              {fileSearch && (
                <Button
                  variant="outline"
                  onClick={() => setFileSearch('')}
                  className="border-white/30 text-white"
                >
                  Clear
                </Button>
              )}
            </div>
            {files.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleSelectAll} className="border-white/30 text-white">
                  {selectedFileIds.length === files.length ? 'Clear Selection' : 'Select All'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedFileIds([])}
                  disabled={!hasSelection}
                  className="border-white/30 text-white"
                >
                  Clear
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDeleteSelected}
                  disabled={!hasSelection}
                >
                  Delete Selected ({selectedFileIds.length})
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {filesLoading ? (
              <div className="flex items-center justify-center py-12">
                <LoadingIndicator label="Loading files..." />
              </div>
            ) : (
              <>
                {childFolders.length > 0 && (
                  <div className="mb-6">
                    <p className="text-sm font-medium mb-3 text-white/80">Folders</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {childFolders.map((folder) => (
                        <motion.div
                          key={folder.id}
                          {...motionProps(0.1)}
                          className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-white/30 hover:bg-white/10"
                        >
                          <button
                            onClick={() => handleOpenFolder(folder.id)}
                            className="flex items-center space-x-3 text-left flex-1 min-w-0"
                          >
                            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary to-indigo-500 text-white flex items-center justify-center">
                              <Folder className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium truncate text-white">{folder.name}</p>
                              <p className="text-xs text-white/60 truncate">{folder.path}</p>
                              {(folder.isPublic || folder.hasPassword) && (
                                <div className="mt-1 flex flex-wrap items-center gap-2">
                                  {folder.isPublic && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-200">
                                      <Share2 className="h-3 w-3" />
                                      Public
                                    </span>
                                  )}
                                  {folder.hasPassword && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/15 px-2 py-0.5 text-[11px] text-yellow-200">
                                      <Lock className="h-3 w-3" />
                                      Protected
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </button>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation()
                                setShareModalFolder(folder)
                              }}
                              className="text-white/70 hover:text-white"
                            >
                              <Share2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteFolder(folder)
                              }}
                              className="text-white/70 hover:text-white"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
                {files.length === 0 ? (
                  <motion.div
                    {...motionProps(0.15)}
                    className="text-center py-12 text-white/60"
                  >
                    <Upload className="h-12 w-12 mx-auto mb-4 opacity-60" />
                    <p>
                      {childFolders.length > 0
                        ? 'No files in this folder yet.'
                        : 'No files yet. Upload your first file to get started!'}
                    </p>
                  </motion.div>
                ) : (
                  <div className="space-y-3">
                    {files.map((file, index) => (
                      <motion.div key={file.id} {...motionProps(0.1 + index * 0.03)}>
                        <FileCard
                          file={file}
                          onDownload={handleDownload}
                          onDelete={handleDelete}
                          onShare={handleShare}
                          selectable
                          selected={selectedFileIds.includes(file.id)}
                          onSelectChange={handleSelectFile}
                        />
                      </motion.div>
                    ))}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )

  const renderRecentFilesContent = () => (
    <div className="space-y-8">
      <motion.div {...motionProps(0)}>
        <Card className="border-white/10 bg-white/5 backdrop-blur">
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Recent Files</CardTitle>
                <p className="text-sm text-white/70">Showing your latest uploads (up to 7 at a time).</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                  <Input
                    value={recentSearch}
                    onChange={(e) => setRecentSearch(e.target.value)}
                    placeholder="Search by file name"
                    className="pl-10 bg-white/5 border-white/30 text-white placeholder:text-white/60"
                  />
                </div>
                {recentSearch && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setRecentSearch('')
                      fetchRecentFiles('')
                    }}
                    className="border-white/30 text-white"
                  >
                    Clear
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => fetchRecentFiles(recentSearch)}
                  disabled={recentLoading}
                  className="border-white/30 text-white"
                >
                  Refresh
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {recentLoading ? (
              <div className="flex items-center justify-center py-12">
                <LoadingIndicator label="Loading recent files..." />
              </div>
            ) : recentFiles.length === 0 ? (
              <motion.div {...motionProps(0.1)} className="text-center py-10 text-white/70">
                <Upload className="h-12 w-12 mx-auto mb-4 opacity-60" />
                <p>No recent files match your search.</p>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {recentFiles.map((file, index) => (
                  <motion.div key={file.id} {...motionProps(0.05 + index * 0.03)}>
                    <FileCard
                      file={file}
                      onDownload={handleDownload}
                      onDelete={handleDelete}
                      onShare={handleShare}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )

  const renderMobileTabs = () => (
    <div className="md:hidden border-b border-white/10 px-4 py-3 flex gap-2 overflow-x-auto bg-white/5 backdrop-blur">
      {userTabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={cn(
            'px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition',
            activeTab === tab.id
              ? 'bg-[length:200%_auto] bg-[linear-gradient(120deg,#ffb347,#ff6a88,#b14dff)] text-white shadow-lg'
              : 'bg-white/10 text-white/70'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_20%_20%,rgba(255,106,136,0.25),transparent_55%),radial-gradient(circle_at_80%_0%,rgba(91,62,252,0.28),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(46,230,213,0.25),transparent_50%),#050910]">
        <LoadingIndicator fullscreen label="Preparing your workspace..." />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_20%_20%,rgba(255,106,136,0.25),transparent_55%),radial-gradient(circle_at_80%_0%,rgba(91,62,252,0.28),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(46,230,213,0.25),transparent_50%),#050910] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -left-12 top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,_rgba(255,106,136,0.45),_transparent_70%)] blur-3xl" />
        <div className="absolute right-0 bottom-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,_rgba(46,230,213,0.4),_transparent_60%)] blur-[230px]" />
      </div>
      <div className="relative flex min-h-screen  backdrop-blur-xl">
        <SidebarNav
        title="User Panel"
        subtitle="Navigate your workspace"
        tabs={userTabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
        <div className="flex-1 flex flex-col">
          <header className="border-b border-white/10 bg-white/5 backdrop-blur">
            <div className="px-4 py-4 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">File Manager</h1>
                <p className="text-sm text-white/70">Welcome back, {user.employeeId}</p>
              </div>
              <div className="flex items-center space-x-4">
                {/* <ThemeToggle /> */}
                <Button variant="outline" onClick={handleLogout} className="border-white/30 text-white">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </header>
          {renderMobileTabs()}
          <div className="container mx-auto px-4 py-8 flex-1 w-full space-y-8">
            {activeTab === 'dashboard' && renderDashboardContent()}
            {activeTab === 'files' && renderFileManagerContent()}
            {activeTab === 'recent' && renderRecentFilesContent()}
          </div>
        </div>
      </div>
      <NamePromptModal
        isOpen={showFolderModal}
        onClose={() => setShowFolderModal(false)}
        title="Create new folder"
        description="Name your folder to keep things organized."
        placeholder="e.g., Marketing Assets"
        confirmLabel="Create Folder"
        onSubmit={handleCreateFolder}
      />
      <ShareFolderModal
        isOpen={Boolean(shareModalFolder)}
        folder={shareModalFolder}
        onClose={() => setShareModalFolder(null)}
        onUpdated={handleFolderShareUpdated}
      />
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleUpload}
        currentFolder={currentFolder}
      />
      {isDownloading && (
        <LoadingIndicator fullscreen label="Preparing your download..." />
      )}
    </div>
  )
}

