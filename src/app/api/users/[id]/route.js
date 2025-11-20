import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'

export async function GET(request, { params }) {
  try {
    const { id } = await params
    const token = request.cookies.get('token')?.value
    const user = await getCurrentUser(token)

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const targetUser = await prisma.user.findUnique({
      where: { id },
      include: {
        files: {
          orderBy: {
            uploadedAt: 'desc',
          },
        },
        activityLogs: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 50,
        },
        _count: {
          select: {
            files: true,
            activityLogs: true,
          },
        },
      },
    })

    if (!targetUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ user: targetUser })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params
    const token = request.cookies.get('token')?.value
    const user = await getCurrentUser(token)

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { password, storageLimit } = await request.json()

    const updateData = {}
    if (password) {
      updateData.password = await hashPassword(password)
    }
    if (storageLimit !== undefined) {
      updateData.storageLimit = parseFloat(storageLimit) * 1024 * 1024 * 1024
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    })

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'update_user',
        details: `Updated user: ${updatedUser.employeeId}`,
      },
    })

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        employeeId: updatedUser.employeeId,
        storageLimit: updatedUser.storageLimit,
        storageUsed: updatedUser.storageUsed,
      },
    })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params
    const token = request.cookies.get('token')?.value
    const user = await getCurrentUser(token)

    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const targetUser = await prisma.user.findUnique({
      where: { id },
    })

    if (!targetUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    await prisma.user.delete({
      where: { id },
    })

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'delete_user',
        details: `Deleted user: ${targetUser.employeeId}`,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

