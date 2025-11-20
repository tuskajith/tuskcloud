import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { deleteFolderFromS3 } from '@/lib/s3Client'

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

    const folder = await prisma.folder.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            files: true,
          },
        },
      },
    })

    if (!folder || folder.userId !== user.id) {
      return NextResponse.json(
        { error: 'Folder not found' },
        { status: 404 }
      )
    }

    const childFoldersCount = await prisma.folder.count({
      where: { parentId: id },
    })

    if (folder._count.files > 0 || childFoldersCount > 0) {
      return NextResponse.json(
        { error: 'Folder must be empty before deletion' },
        { status: 400 }
      )
    }

    await prisma.folder.delete({
      where: { id },
    })

    try {
      await deleteFolderFromS3(user.employeeId, folder.path)
    } catch (error) {
      console.error('Failed to remove folder marker from S3:', error)
    }

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'delete_folder',
        details: `Deleted folder: ${folder.path}`,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete folder error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

