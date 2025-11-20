'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ActivityLog } from '@/components/admin/ActivityLog'
import { ThemeToggle } from '@/components/ThemeToggle'
import { ArrowLeft, LogOut } from 'lucide-react'
import { formatFileSize } from '@/utils/formatFileSize'
import { format } from 'date-fns'

export default function UserDetailPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const params = useParams()

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/verify')
      const data = await res.json()

      if (!data.user || data.user.role !== 'admin') {
        router.push('/login')
        return
      }
    } catch (error) {
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }, [router])

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch(`/api/users/${params.id}`)
      const data = await res.json()

      if (!res.ok) {
        router.push('/admin')
        return
      }

      setUser(data.user)
    } catch (error) {
      console.error('Error fetching user:', error)
      router.push('/admin')
    }
  }, [params.id, router])

  useEffect(() => {
    checkAuth()
    fetchUser()
  }, [checkAuth, fetchUser])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.push('/admin')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-bold">User Details</h1>
          </div>
          <div className="flex items-center space-x-4">
            {/* <ThemeToggle /> */}
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>User Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Employee ID</p>
                <p className="text-lg font-semibold">{user.employeeId}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Storage Limit</p>
                <p className="text-lg font-semibold">
                  {formatFileSize(user.storageLimit)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Storage Used</p>
                <p className="text-lg font-semibold">
                  {formatFileSize(user.storageUsed)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Usage</p>
                <p className="text-lg font-semibold">
                  {((user.storageUsed / user.storageLimit) * 100).toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Files</p>
                <p className="text-lg font-semibold">{user._count?.files || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="text-lg font-semibold">
                  {format(new Date(user.createdAt), 'MMM d, yyyy')}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Files</CardTitle>
            </CardHeader>
            <CardContent>
              {user.files.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">
                  No files uploaded yet
                </p>
              ) : (
                <div className="space-y-2">
                  {user.files.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{file.fileName}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatFileSize(file.fileSize)} •{' '}
                          {format(new Date(file.uploadedAt), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <ActivityLog logs={user.activityLogs || []} />
      </div>
    </div>
  )
}

