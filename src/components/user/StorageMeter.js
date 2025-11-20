'use client'

import { useId } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { formatFileSize } from '@/utils/formatFileSize'

export function StorageMeter({ storageUsed, storageLimit }) {
  const gradientId = useId()
  const percentage = (storageUsed / storageLimit) * 100
  const circumference = 2 * Math.PI * 45
  const offset = circumference - (percentage / 100) * circumference

  return (
    <Card>
      <CardHeader>
        <CardTitle>Storage Usage</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center space-x-8">
          <div className="relative w-32 h-32">
            <svg className="transform -rotate-90 w-32 h-32" viewBox="0 0 128 128">
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffb347" />
                  <stop offset="50%" stopColor="#ff6a88" />
                  <stop offset="100%" stopColor="#b14dff" />
                </linearGradient>
              </defs>
              <circle
                cx="64"
                cy="64"
                r="45"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-white/10"
              />
              <circle
                cx="64"
                cy="64"
                r="45"
                strokeWidth="8"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                stroke={`url(#${gradientId})`}
                className="transition-all duration-500 drop-shadow-[0_0_25px_rgba(255,106,136,0.35)]"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold gradient-text">{Math.round(percentage)}%</span>
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-white/70">Used</p>
              <p className="text-lg font-semibold">{formatFileSize(storageUsed)}</p>
            </div>
            <div>
              <p className="text-sm text-white/70">Total</p>
              <p className="text-lg font-semibold">{formatFileSize(storageLimit)}</p>
            </div>
            <div>
              <p className="text-sm text-white/70">Available</p>
              <p className="text-lg font-semibold">
                {formatFileSize(storageLimit - storageUsed)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

