import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value
    const user = await getCurrentUser(token)

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const users = await prisma.user.findMany({
      select: {
        storageLimit: true,
        storageUsed: true,
        files: {
          select: {
            fileType: true,
            fileSize: true,
          },
        },
      },
    })

    const totalStorageLimit = users.reduce((sum, u) => sum + u.storageLimit, 0)
    const totalStorageUsed = users.reduce((sum, u) => sum + u.storageUsed, 0)

    // File type distribution
    const fileTypeMap = {}
    users.forEach((u) => {
      u.files.forEach((file) => {
        const type = file.fileType.split('/')[0] || 'other'
        fileTypeMap[type] = (fileTypeMap[type] || 0) + file.fileSize
      })
    })

    const fileTypeDistribution = Object.entries(fileTypeMap).map(([type, size]) => ({
      type,
      size,
    }))

    return NextResponse.json({
      totalUsers: users.length,
      totalStorageLimit,
      totalStorageUsed,
      fileTypeDistribution,
      users: users.map((u) => ({
        storageLimit: u.storageLimit,
        storageUsed: u.storageUsed,
        usagePercent: (u.storageUsed / u.storageLimit) * 100,
      })),
    })
  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

