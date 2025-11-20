import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword } from '@/lib/auth'
import { getSignedDownloadUrl } from '@/lib/s3Client'

export async function POST(request, { params }) {
  try {
    const { id } = await params
    const { slug, password } = await request.json()

    if (!slug) {
      return NextResponse.json({ error: 'Share identifier is required' }, { status: 400 })
    }

    const file = await prisma.file.findUnique({
      where: { id },
      include: {
        folder: {
          select: {
            id: true,
            shareSlug: true,
            isPublic: true,
            passwordHash: true,
          },
        },
      },
    })

    if (!file || !file.folder || file.folder.shareSlug !== slug || !file.folder.isPublic) {
      return NextResponse.json({ error: 'File not available for sharing' }, { status: 404 })
    }

    if (file.folder.passwordHash) {
      if (!password) {
        return NextResponse.json(
          { error: 'Password required', requiresPassword: true },
          { status: 403 }
        )
      }

      const isValid = await verifyPassword(password.trim(), file.folder.passwordHash)
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid password' }, { status: 403 })
      }
    }

    const downloadUrl = await getSignedDownloadUrl(file.s3Key)

    return NextResponse.json({
      downloadUrl,
      fileName: file.fileName,
    })
  } catch (error) {
    console.error('Public file download error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


