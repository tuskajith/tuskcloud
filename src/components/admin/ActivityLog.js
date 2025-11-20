'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { format } from 'date-fns'
import { Activity } from 'lucide-react'

export function ActivityLog({ logs }) {
  const getActionIcon = (action) => {
    switch (action) {
      case 'login':
        return '🔐'
      case 'upload':
        return '📤'
      case 'download':
        return '📥'
      case 'delete':
        return '🗑️'
      case 'create_user':
        return '➕'
      case 'update_user':
        return '✏️'
      case 'delete_user':
        return '❌'
      default:
        return '📝'
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5" />
          <CardTitle>Recent Activity</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No activity logs yet
            </p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start space-x-3 p-3 rounded-lg border bg-card hover:bg-white/10 transition-colors"
              >
                <span className="text-xl">{getActionIcon(log.action)}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{log.action}</p>
                  {log.details && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {log.details}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {format(new Date(log.createdAt), 'MMM d, yyyy HH:mm')}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}

