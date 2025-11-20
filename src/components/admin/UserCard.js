'use client'

import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatFileSize } from '@/utils/formatFileSize'
import { format } from 'date-fns'
import { Trash2, Eye, User, KeyRound, HardDrive } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function UserCard({ user, onDelete, onChangePassword, onChangeStorage }) {
  const router = useRouter()
  const usagePercent = (user.storageUsed / user.storageLimit) * 100

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4 flex-1">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg">{user.employeeId}</h3>
              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Storage Used:</span>
                  <span className="font-medium">
                    {formatFileSize(user.storageUsed)} / {formatFileSize(user.storageLimit)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${usagePercent > 90
                        ? 'bg-red-500'
                        : usagePercent > 70
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                    style={{ width: `${Math.min(usagePercent, 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span>Files:</span>
                  <span className="font-medium">{user._count?.files || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Created:</span>
                  <span>{format(new Date(user.createdAt), 'MMM d, yyyy')}</span>
                </div>
              </div>
            </div>
          </div>
          {user.role !== 'admin' && (
            <div className="flex items-center space-x-2 ml-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => router.push(`/admin/users/${user.id}`)}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => onDelete(user.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => onChangePassword?.(user)}>
            <KeyRound className="h-4 w-4 mr-2" />
            Change Password
          </Button>
          <Button variant="outline" size="sm" onClick={() => onChangeStorage?.(user)}>
            <HardDrive className="h-4 w-4 mr-2" />
            Update Storage
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

