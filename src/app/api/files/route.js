import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { uploadFileToS3 } from '@/lib/s3Client'
import { hashPassword } from '@/lib/auth'
import { checkStorageLimit } from '@/utils/storageLimitCheck'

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

    const { searchParams } = new URL(request.url)
    const sortBy = searchParams.get('sortBy') || 'uploadedAt'
    const order = searchParams.get('order') || 'desc'
    const folderId = searchParams.get('folderId')
    const limitParam = parseInt(searchParams.get('limit') || '0', 10)
    const limit = Number.isNaN(limitParam) ? 0 : limitParam
    const search = searchParams.get('search')?.trim()

    let folderFilter = {}
    if (folderId && folderId !== 'root') {
      const folder = await prisma.folder.findFirst({
        where: { id: folderId, userId: user.id },
      })

      if (!folder) {
        return NextResponse.json(
          { error: 'Folder not found' },
          { status: 404 }
        )
      }
      folderFilter = { folderId }
    } else if (folderId === 'root') {
      folderFilter = { folderId: null }
    }

    const where = {
      userId: user.id,
      ...folderFilter,
      ...(search
        ? {
            fileName: {
              contains: search,
            },
          }
        : {}),
    }

    const queryOptions = {
      where,
      orderBy: {
        [sortBy]: order,
      },
    }

    if (limit > 0) {
      queryOptions.take = limit
    }

    const files = await prisma.file.findMany(queryOptions)

    return NextResponse.json({ files })
  } catch (error) {
    console.error('Get files error:', error)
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

    // Get latest user data from database to ensure accurate storage info
    const currentUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        employeeId: true,
        storageUsed: true,
        storageLimit: true,
      },
    })

    if (!currentUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const password = formData.get('password')
    const folderId = formData.get('folderId')

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    let targetFolder = null
    if (folderId && folderId !== 'root') {
      targetFolder = await prisma.folder.findFirst({
        where: { id: folderId, userId: user.id },
      })

      if (!targetFolder) {
        return NextResponse.json(
          { error: 'Folder not found' },
          { status: 404 }
        )
      }
    }

    // Check storage limit with latest user data
    const storageCheck = checkStorageLimit(currentUser.storageUsed, currentUser.storageLimit, file.size)
    if (!storageCheck.allowed) {
      return NextResponse.json(
        { error: storageCheck.message },
        { status: 400 }
      )
    }

    // Upload to S3
    const uploadResult = await uploadFileToS3(
      file,
      currentUser.employeeId,
      targetFolder?.path ?? ''
    )

    // Hash password if provided
    let passwordHash = null
    if (password) {
      passwordHash = await hashPassword(password)
    }

    // Save to database
    const dbFile = await prisma.file.create({
      data: {
        fileName: uploadResult.fileName,
        fileSize: uploadResult.fileSize,
        fileType: uploadResult.fileType,
        s3Key: uploadResult.s3Key,
        passwordHash,
        userId: currentUser.id,
        folderId: targetFolder?.id ?? null,
      },
    })

    // Update user storage
    await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        storageUsed: {
          increment: uploadResult.fileSize,
        },
      },
    })

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId: currentUser.id,
        action: 'upload',
        details: `Uploaded file: ${uploadResult.fileName}`,
      },
    })

    return NextResponse.json({
      success: true,
      file: dbFile,
    })
  } catch (error) {
    console.error('Upload file error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

