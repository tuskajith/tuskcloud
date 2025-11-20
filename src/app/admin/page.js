'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { UserCard } from '@/components/admin/UserCard'
import { StorageChart, FileTypeChart } from '@/components/admin/StorageChart'
import { ActivityLog } from '@/components/admin/ActivityLog'
import { CreateUserModal } from '@/components/admin/CreateUserModal'
import { NamePromptModal } from '@/components/common/NamePromptModal'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { ThemeToggle } from '@/components/ThemeToggle'
import { SidebarNav } from '@/components/layout/SidebarNav'
import { StorageMeter } from '@/components/user/StorageMeter'
import { FileCard } from '@/components/user/FileCard'
import { UploadModal } from '@/components/user/UploadModal'
import { useToast } from '@/components/ui/ToastProvider'
import { LoadingIndicator } from '@/components/ui/LoadingIndicator'
import { motion } from 'framer-motion'
import {
  Plus,
  LogOut,
  Users,
  HardDrive,
  FileText,
  LayoutDashboard,
  FolderOpen,
  Activity,
  Upload,
  ArrowUpDown,
  Trash2,
} from 'lucide-react'
import { formatFileSize } from '@/utils/formatFileSize'
import { cn } from '@/utils/cn'

export default function AdminDashboard() {
  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState(null)
  const [activityLogs, setActivityLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [adminFiles, setAdminFiles] = useState([])
  const [adminFolders, setAdminFolders] = useState([])
  const [adminCurrentFolderId, setAdminCurrentFolderId] = useState(null)
  const [adminSelectedFileIds, setAdminSelectedFileIds] = useState([])
  const [adminShowUploadModal, setAdminShowUploadModal] = useState(false)
  const [adminShowFolderModal, setAdminShowFolderModal] = useState(false)
  const [adminSortBy, setAdminSortBy] = useState('uploadedAt')
  const [adminSortOrder, setAdminSortOrder] = useState('desc')
  const [passwordModalUser, setPasswordModalUser] = useState(null)
  const [storageModalUser, setStorageModalUser] = useState(null)
  const router = useRouter()
  const { addToast } = useToast()

  const adminTabs = useMemo(
    () => [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'Storage overview & insights',
        icon: LayoutDashboard,
      },
      {
        id: 'files',
        label: 'Files',
        description: 'Admin uploads & folders',
        icon: FolderOpen,
      },
      {
        id: 'users',
        label: 'Users',
        description: 'Manage employees',
        icon: Users,
      },
      {
        id: 'activity',
        label: 'Activity',
        description: 'System log stream',
        icon: Activity,
      },
    ],
    []
  )

  const adminCurrentFolder = useMemo(
    () => adminFolders.find((folder) => folder.id === adminCurrentFolderId) || null,
    [adminFolders, adminCurrentFolderId]
  )

  const adminBreadcrumb = useMemo(() => {
    if (!adminCurrentFolder) return []
    const trail = []
    let folder = adminCurrentFolder
    while (folder) {
      trail.unshift(folder)
      folder = adminFolders.find((f) => f.id === folder.parentId) || null
    }
    return trail
  }, [adminCurrentFolder, adminFolders])

  const adminChildFolders = useMemo(() => {
    const parentId = adminCurrentFolder?.id ?? null
    return adminFolders.filter((folder) => (folder.parentId ?? null) === parentId)
  }, [adminFolders, adminCurrentFolder])

  const motionProps = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.45, delay },
  })

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/verify')
      const data = await res.json()

      if (!data.user || data.user.role !== 'admin') {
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

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/users')
      const data = await res.json()
      setUsers(data.users || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/users/stats')
      const data = await res.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }, [])

  const fetchActivityLogs = useCallback(async () => {
    try {
      const allLogs = []
      for (const u of users) {
        try {
          const res = await fetch(`/api/users/${u.id}`)
          const data = await res.json()
          if (data.user?.activityLogs) {
            allLogs.push(...data.user.activityLogs)
          }
        } catch (err) {
          console.error(`Error fetching logs for user ${u.id}:`, err)
        }
      }
      allLogs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      setActivityLogs(allLogs.slice(0, 20))
    } catch (error) {
      console.error('Error fetching activity logs:', error)
    }
  }, [users])

  const fetchAdminFolders = useCallback(async () => {
    try {
      const res = await fetch('/api/folders')
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch folders')
      }
      setAdminFolders(data.folders || [])
    } catch (error) {
      console.error('Error fetching admin folders:', error)
    }
  }, [])

  const fetchAdminFiles = useCallback(async () => {
    try {
      const folderParam = adminCurrentFolderId ? `&folderId=${adminCurrentFolderId}` : '&folderId=root'
      const res = await fetch(`/api/files?sortBy=${adminSortBy}&order=${adminSortOrder}${folderParam}`)
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch files')
      }
      setAdminFiles(data.files || [])
      setAdminSelectedFileIds([])
    } catch (error) {
      console.error('Error fetching admin files:', error)
    }
  }, [adminCurrentFolderId, adminSortBy, adminSortOrder])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
    if (user) {
      fetchUsers()
      fetchStats()
    }
  }, [user, fetchUsers, fetchStats])

  useEffect(() => {
    if (users.length > 0) {
      fetchActivityLogs()
    }
  }, [users, fetchActivityLogs])

  useEffect(() => {
    if (user) {
      fetchAdminFolders()
    }
  }, [user, fetchAdminFolders])

  useEffect(() => {
    if (user) {
      fetchAdminFiles()
    }
  }, [user, fetchAdminFiles])

  const handleAdminUpload = async (formData, onProgress) => {
    try {
      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100
          onProgress(percentComplete)
        }
      })

      return new Promise((resolve, reject) => {
        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            fetchAdminFiles()
            checkAuth()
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

  const handleAdminDownload = async (fileId, password) => {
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

    const link = document.createElement('a')
    link.href = data.downloadUrl
    link.download = data.fileName
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    fetchAdminFiles()
  }

  const handleAdminDeleteFile = async (fileId) => {
    if (!confirm('Delete this file?')) return
    try {
      const res = await fetch(`/api/files/${fileId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Delete failed')
      }
      fetchAdminFiles()
      checkAuth()
      addToast({
        variant: 'success',
        title: 'File removed',
        description: 'Admin file deleted successfully.',
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Delete failed',
        description: error.message || 'Unable to delete file.',
      })
    }
  }

  const handleAdminShare = async (fileId, password) => {
    const url = password
      ? `/api/files/${fileId}?password=${encodeURIComponent(password)}`
      : `/api/files/${fileId}`

    const res = await fetch(url)
    const data = await res.json()

    if (!res.ok) {
      if (data.requiresPassword) {
        throw new Error('Password required')
      }
      throw new Error(data.error || 'Unable to generate link')
    }

    try {
      await navigator.clipboard.writeText(data.downloadUrl)
      addToast({
        variant: 'success',
        title: 'Link copied',
        description: 'Shareable link copied to clipboard.',
      })
    } catch {
      addToast({
        variant: 'warning',
        title: 'Clipboard blocked',
        description: 'Copy manually: ' + data.downloadUrl,
      })
    }
  }

  const handleAdminCreateFolder = async (name) => {
    if (!name) return
    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          parentId: adminCurrentFolder?.id ?? null,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create folder')
      }
      setAdminCurrentFolderId(data.folder.id)
      fetchAdminFolders()
      addToast({
        variant: 'success',
        title: 'Folder created',
        description: `"${data.folder.name}" has been added.`,
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Folder creation failed',
        description: error.message || 'Unable to create folder.',
      })
    }
  }

  const handleAdminDeleteFolder = async (folder) => {
    if (!confirm(`Delete folder "${folder.name}"? Folder must be empty.`)) return
    try {
      const res = await fetch(`/api/folders/${folder.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete folder')
      }
      if (adminCurrentFolderId === folder.id) {
        setAdminCurrentFolderId(folder.parentId ?? null)
      }
      fetchAdminFolders()
      fetchAdminFiles()
      addToast({
        variant: 'success',
        title: 'Folder deleted',
        description: `"${folder.name}" removed.`,
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Delete failed',
        description: error.message || 'Unable to delete folder.',
      })
    }
  }

  const handleAdminDeleteCurrentFolder = async () => {
    if (!adminCurrentFolder) return
    return handleAdminDeleteFolder(adminCurrentFolder)
  }

  const handleAdminSelectFile = (fileId, checked) => {
    setAdminSelectedFileIds((prev) => {
      if (checked) {
        return prev.includes(fileId) ? prev : [...prev, fileId]
      }
      return prev.filter((id) => id !== fileId)
    })
  }

  const handleAdminSelectAll = () => {
    if (adminSelectedFileIds.length === adminFiles.length) {
      setAdminSelectedFileIds([])
    } else {
      setAdminSelectedFileIds(adminFiles.map((file) => file.id))
    }
  }

  const handleAdminDeleteSelected = async () => {
    if (adminSelectedFileIds.length === 0) return
    if (!confirm(`Delete ${adminSelectedFileIds.length} selected file(s)?`)) return
    try {
      for (const id of adminSelectedFileIds) {
        const res = await fetch(`/api/files/${id}`, {
          method: 'DELETE',
        })
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error || 'Failed to delete a file')
        }
      }
      setAdminSelectedFileIds([])
      fetchAdminFiles()
      checkAuth()
      addToast({
        variant: 'success',
        title: 'Files deleted',
        description: 'Selected admin files removed.',
      })
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Bulk delete failed',
        description: error.message || 'Unable to delete selected files.',
      })
    }
  }

  const adminHasSelection = adminSelectedFileIds.length > 0
  const adminAvailableStorage = user ? Math.max(user.storageLimit - user.storageUsed, 0) : 0
  const handleAdminSort = (field) => {
    if (adminSortBy === field) {
      setAdminSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setAdminSortBy(field)
      setAdminSortOrder('desc')
    }
  }

  const handleCreateUser = async (userData) => {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.error || 'Failed to create user')
    }

    fetchUsers()
    fetchStats()
    addToast({
      variant: 'success',
      title: 'User created',
      description: `${userData.employeeId} is now onboarded.`,
    })
  }

  const updateUser = async (userId, password, storageLimit) => {
    try {
      const updateData = {}
      if (password) updateData.password = password
      if (storageLimit !== undefined && storageLimit !== null) {
        updateData.storageLimit = storageLimit
      }

      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to update user')
      }

      fetchUsers()
      fetchStats()
      return true
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Update failed',
        description: error.message || 'Unable to update user.',
      })
      throw error
    }
  }

  const handlePasswordChangeSubmit = async (newPassword) => {
    if (!passwordModalUser) {
      throw new Error('No user selected')
    }
    await updateUser(passwordModalUser.id, newPassword, null)
    addToast({
      variant: 'success',
      title: 'Password updated',
      description: `${passwordModalUser.employeeId}'s password has been reset.`,
    })
  }

  const handleStorageLimitSubmit = async (limitGb) => {
    if (!storageModalUser) {
      throw new Error('No user selected')
    }
    const parsedLimit = parseFloat(limitGb)
    if (Number.isNaN(parsedLimit) || parsedLimit <= 0) {
      throw new Error('Enter a valid storage limit above 0')
    }
    await updateUser(storageModalUser.id, null, parsedLimit)
    addToast({
      variant: 'success',
      title: 'Storage limit updated',
      description: `${storageModalUser.employeeId} now has ${parsedLimit.toFixed(1)} GB available.`,
    })
  }

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This will also delete all their files.')) {
      return
    }

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to delete user')
      }

      fetchUsers()
      fetchStats()
    } catch (error) {
      addToast({
        variant: 'error',
        title: 'Delete failed',
        description: error.message || 'Unable to delete user.',
      })
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const renderDashboardContent = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length, icon: Users },
          {
            label: 'Total Storage',
            value: stats ? formatFileSize(stats.totalStorageLimit) : '0',
            icon: HardDrive,
          },
          {
            label: 'Storage Used',
            value: stats ? formatFileSize(stats.totalStorageUsed) : '0',
            icon: FileText,
          },
          {
            label: 'Usage',
            value: stats
              ? `${((stats.totalStorageUsed / stats.totalStorageLimit) * 100).toFixed(1)}%`
              : '0%',
            icon: LayoutDashboard,
          },
        ].map((card, index) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.label}
              {...motionProps(index * 0.05)}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur"
            >
              <div className="flex items-center justify-between text-white">
                <div>
                  <p className="text-sm text-white/70">{card.label}</p>
                  <p className="text-2xl font-bold">{card.value}</p>
                </div>
                <Icon className="h-8 w-8 text-primary" />
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        {users.length > 0 && (
          <motion.div {...motionProps(0.1)} className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-xl">
            <StorageChart users={users} />
          </motion.div>
        )}
        {stats && stats.fileTypeDistribution.length > 0 && (
          <motion.div {...motionProps(0.15)} className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-xl">
            <FileTypeChart fileTypeDistribution={stats.fileTypeDistribution} />
          </motion.div>
        )}
      </div>
    </div>
  )

  const renderUsersContent = () => (
    <motion.div {...motionProps(0)}>
      <Card className="border-white/10 bg-white/5 backdrop-blur">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Users</CardTitle>
            <Button onClick={() => setShowCreateModal(true)} className="bg-gradient-to-r from-primary to-indigo-500 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Create User
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-12 text-white/60">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-60" />
              <p>No users yet. Create your first user to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {users.map((u, index) => (
                <motion.div key={u.id} {...motionProps(0.05 + index * 0.03)}>
                  <UserCard
                    user={u}
                    onDelete={handleDeleteUser}
                    onChangePassword={setPasswordModalUser}
                    onChangeStorage={setStorageModalUser}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )

  const renderActivityContent = () => (
    <motion.div {...motionProps(0)}>
      <ActivityLog logs={activityLogs} />
    </motion.div>
  )

  const renderFilesContent = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <StorageMeter storageUsed={user.storageUsed} storageLimit={user.storageLimit} />
        </div>
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Admin File Manager</CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" onClick={() => setAdminShowFolderModal(true)}>
                    <FolderOpen className="h-4 w-4 mr-2" />
                    New Folder
                  </Button>
                  {adminCurrentFolder && (
                    <Button variant="outline" onClick={handleAdminDeleteCurrentFolder}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Folder
                    </Button>
                  )}
                  <Button onClick={() => setAdminShowUploadModal(true)}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Files
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Files in folder</p>
                  <p className="text-2xl font-bold">{adminFiles.length}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Storage Used</p>
                  <p className="text-2xl font-bold">{formatFileSize(user.storageUsed)}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-muted-foreground">Available</p>
                  <p className="text-2xl font-bold">{formatFileSize(adminAvailableStorage)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <CardTitle>Files & Folders</CardTitle>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => handleAdminSort('uploadedAt')}>
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Date
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleAdminSort('fileSize')}>
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Size
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleAdminSort('fileType')}>
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Type
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <button
              onClick={() => setAdminCurrentFolderId(null)}
              className={cn(
                'font-medium',
                adminCurrentFolder ? 'text-muted-foreground hover:text-foreground' : 'text-foreground'
              )}
            >
              Root
            </button>
            {adminBreadcrumb.map((folder, index) => (
              <div key={folder.id} className="flex items-center space-x-2">
                <span>/</span>
                <button
                  onClick={() => setAdminCurrentFolderId(folder.id)}
                  className={cn(
                    'font-medium',
                    index === adminBreadcrumb.length - 1
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {folder.name}
                </button>
              </div>
            ))}
          </div>
          {adminFiles.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleAdminSelectAll}>
                {adminSelectedFileIds.length === adminFiles.length ? 'Clear Selection' : 'Select All'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAdminSelectedFileIds([])}
                disabled={!adminHasSelection}
              >
                Clear
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleAdminDeleteSelected}
                disabled={!adminHasSelection}
              >
                Delete Selected ({adminSelectedFileIds.length})
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {adminChildFolders.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-medium mb-3">Folders</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {adminChildFolders.map((folder) => (
                  <div
                    key={folder.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <button
                      onClick={() => setAdminCurrentFolderId(folder.id)}
                      className="flex items-center space-x-3 text-left flex-1 min-w-0"
                    >
                      <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                        <FolderOpen className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{folder.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{folder.path}</p>
                      </div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAdminDeleteFolder(folder)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminFiles.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Upload className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>
                {adminChildFolders.length > 0
                  ? 'No files in this folder yet.'
                  : 'No files yet. Upload your first file to get started!'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {adminFiles.map((file) => (
                <FileCard
                  key={file.id}
                  file={file}
                  onDownload={handleAdminDownload}
                  onDelete={handleAdminDeleteFile}
                  onShare={handleAdminShare}
                  selectable
                  selected={adminSelectedFileIds.includes(file.id)}
                  onSelectChange={handleAdminSelectFile}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  const renderMobileTabs = () => (
    <div className="md:hidden border-b border-white/10 px-4 py-3 flex gap-2 overflow-x-auto bg-white/5 backdrop-blur">
      {adminTabs.map((tab) => (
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
        <LoadingIndicator fullscreen label="Preparing admin workspace..." />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_20%_20%,rgba(255,106,136,0.25),transparent_55%),radial-gradient(circle_at_80%_0%,rgba(91,62,252,0.28),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(46,230,213,0.25),transparent_50%),#050910] text-white">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -right-10 top-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,_rgba(255,106,136,0.45),_transparent_65%)] blur-[180px]" />
        <div className="absolute left-0 bottom-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,_rgba(91,62,252,0.4),_transparent_60%)] blur-[220px]" />
      </div>
      <div className="relative flex min-h-screen  backdrop-blur-xl">
        <SidebarNav
          title="Admin Panel"
          subtitle="Control center"
          tabs={adminTabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
        <div className="flex-1 flex flex-col">
          <header className="border-b border-white/10 bg-white/5 backdrop-blur">
            <div className="px-4 py-4 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-white/70">Manage storage and users</p>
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
            {activeTab === 'files' && renderFilesContent()}
            {activeTab === 'users' && renderUsersContent()}
            {activeTab === 'activity' && renderActivityContent()}
          </div>
        </div>
      </div>

      <CreateUserModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateUser}
      />
      <NamePromptModal
        isOpen={adminShowFolderModal}
        onClose={() => setAdminShowFolderModal(false)}
        title="Create new folder"
        description="Organize admin storage with a custom folder name."
        placeholder="e.g., Project Apollo"
        confirmLabel="Create Folder"
        onSubmit={handleAdminCreateFolder}
      />
      <NamePromptModal
        isOpen={Boolean(passwordModalUser)}
        onClose={() => setPasswordModalUser(null)}
        title={`Change password${passwordModalUser ? ` • ${passwordModalUser.employeeId}` : ''}`}
        description="Set a new temporary password for this user."
        placeholder="Enter new password"
        confirmLabel="Update Password"
        inputType="password"
        trimValue={false}
        emptyErrorMessage="Password is required"
        validator={(value) => (value.length < 6 ? 'Password must be at least 6 characters' : null)}
        onSubmit={handlePasswordChangeSubmit}
      />
      <NamePromptModal
        isOpen={Boolean(storageModalUser)}
        onClose={() => setStorageModalUser(null)}
        title={`Update storage limit${storageModalUser ? ` • ${storageModalUser.employeeId}` : ''}`}
        description="Enter the maximum storage in gigabytes (GB)."
        placeholder="e.g., 10"
        confirmLabel="Update Limit"
        defaultValue={
          storageModalUser
            ? (storageModalUser.storageLimit / (1024 * 1024 * 1024)).toFixed(1)
            : ''
        }
        inputType="number"
        inputProps={{ min: '1', step: '0.5' }}
        helperText="Minimum 1 GB. Existing files remain untouched."
        emptyErrorMessage="Storage limit is required"
        validator={(value) => (parseFloat(value) > 0 ? null : 'Enter a value greater than 0')}
        onSubmit={handleStorageLimitSubmit}
      />
      <UploadModal
        isOpen={adminShowUploadModal}
        onClose={() => setAdminShowUploadModal(false)}
        onUpload={(formData, onProgress) => handleAdminUpload(formData, onProgress)}
        currentFolder={adminCurrentFolder}
      />
    </div>
  )
}

