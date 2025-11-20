import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getSignedDownloadUrl, deleteFileFromS3 } from '@/lib/s3Client'
import { verifyPassword } from '@/lib/auth'

export async function GET(request, { params }) {
  try {
    const { id } = await params
    const token = request.cookies.get('token')?.value
    const user = await getCurrentUser(token)

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const file = await prisma.file.findUnique({
      where: { id },
    })

    if (!file || file.userId !== user.id) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Check if password is required
    const { searchParams } = new URL(request.url)
    const password = searchParams.get('password')

    if (file.passwordHash) {
      if (!password) {
        return NextResponse.json(
          { error: 'Password required', requiresPassword: true },
          { status: 403 }
        )
      }

      const isValid = await verifyPassword(password, file.passwordHash)
      if (!isValid) {
        return NextResponse.json(
          { error: 'Invalid password' },
          { status: 403 }
        )
      }
    }

    // Generate signed URL
    const downloadUrl = await getSignedDownloadUrl(file.s3Key)

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'download',
        details: `Downloaded file: ${file.fileName}`,
      },
    })

    return NextResponse.json({
      downloadUrl,
      fileName: file.fileName,
    })
  } catch (error) {
    console.error('Get file error:', error)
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

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const file = await prisma.file.findUnique({
      where: { id },
    })

    if (!file || file.userId !== user.id) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Delete from S3
    await deleteFileFromS3(file.s3Key)

    // Delete from database
    await prisma.file.delete({
      where: { id },
    })

    // Update user storage
    await prisma.user.update({
      where: { id: user.id },
      data: {
        storageUsed: {
          decrement: file.fileSize,
        },
      },
    })

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'delete',
        details: `Deleted file: ${file.fileName}`,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete file error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

