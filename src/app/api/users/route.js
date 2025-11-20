import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { createUserFolder } from '@/lib/s3Client'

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
        id: true,
        employeeId: true,
        storageLimit: true,
        storageUsed: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            files: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Get users error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const token = request.cookies.get('token')?.value
    const user = await getCurrentUser(token)

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { employeeId, password, storageLimit } = await request.json()

    if (!employeeId || !password || !storageLimit) {
      return NextResponse.json(
        { error: 'Employee ID, password, and storage limit are required' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { employeeId },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this Employee ID already exists' },
        { status: 400 }
      )
    }

    const hashedPassword = await hashPassword(password)
    const storageLimitBytes = parseFloat(storageLimit) * 1024 * 1024 * 1024 // Convert GB to bytes

    // Create user in database
    const newUser = await prisma.user.create({
      data: {
        employeeId,
        password: hashedPassword,
        storageLimit: storageLimitBytes,
        role: 'user',
      },
    })

    // Create S3 folder
    try {
      await createUserFolder(employeeId)
    } catch (error) {
      console.error('Error creating S3 folder:', error)
      // Continue even if folder creation fails
    }

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'create_user',
        details: `Created user: ${employeeId}`,
      },
    })

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        employeeId: newUser.employeeId,
        storageLimit: newUser.storageLimit,
        storageUsed: newUser.storageUsed,
        role: newUser.role,
      },
    })
  } catch (error) {
    console.error('Create user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

