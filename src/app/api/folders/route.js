import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createFolderInS3 } from '@/lib/s3Client'

function sanitizeFolderName(name) {
  if (!name) return ''
  return name.trim().replace(/[\\/]+/g, '')
}

export async function GET(request) {
  try {
    const token = request.cookies.get('token')?.value
    const user = await getCurrentUser(token)

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const folders = await prisma.folder.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        path: true,
        parentId: true,
        userId: true,
        createdAt: true,
        updatedAt: true,
        shareSlug: true,
        isPublic: true,
        passwordHash: true,
        sharedAt: true,
      },
    })

    const sanitizedFolders = folders.map(({ passwordHash, ...folder }) => ({
      ...folder,
      hasPassword: Boolean(passwordHash),
    }))

    return NextResponse.json({ folders: sanitizedFolders })
  } catch (error) {
    console.error('Get folders error:', error)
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

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { name, parentId } = await request.json()
    const sanitizedName = sanitizeFolderName(name)

    if (!sanitizedName) {
      return NextResponse.json(
        { error: 'Folder name is required' },
        { status: 400 }
      )
    }

    let parentFolder = null
    if (parentId) {
      parentFolder = await prisma.folder.findUnique({
        where: { id: parentId },
      })

      if (!parentFolder || parentFolder.userId !== user.id) {
        return NextResponse.json(
          { error: 'Invalid parent folder' },
          { status: 400 }
        )
      }
    }

    const folderPath = parentFolder
      ? `${parentFolder.path}/${sanitizedName}`
      : sanitizedName

    let newFolder
    try {
      newFolder = await prisma.folder.create({
        data: {
          name: sanitizedName,
          path: folderPath,
          parentId: parentFolder?.id ?? null,
          userId: user.id,
        },
      })
    } catch (error) {
      if (error.code === 'P2002') {
        return NextResponse.json(
          { error: 'A folder with this name already exists in the current location' },
          { status: 400 }
        )
      }
      throw error
    }

    try {
      await createFolderInS3(user.employeeId, folderPath)
    } catch (error) {
      // Rollback folder creation if S3 fails
      await prisma.folder.delete({ where: { id: newFolder.id } })
      throw error
    }

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'create_folder',
        details: `Created folder: ${folderPath}`,
      },
    })

    return NextResponse.json({ folder: newFolder })
  } catch (error) {
    console.error('Create folder error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

