import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { getCurrentUser, hashPassword } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function serializeFolder(folder) {
  if (!folder) return null
  const { passwordHash, ...rest } = folder
  return {
    ...rest,
    hasPassword: Boolean(passwordHash),
  }
}

export async function POST(request, { params }) {
  try {
    const { id } = await params
    const token = request.cookies.get('token')?.value
    const user = await getCurrentUser(token)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const folder = await prisma.folder.findUnique({
      where: { id },
    })

    if (!folder || folder.userId !== user.id) {
      return NextResponse.json({ error: 'Folder not found' }, { status: 404 })
    }

    const { enable, password, removePassword } = await request.json()

    if (typeof enable !== 'boolean') {
      return NextResponse.json(
        { error: 'Missing enable flag for sharing update' },
        { status: 400 }
      )
    }

    if (enable === false) {
      const updated = await prisma.folder.update({
        where: { id },
        data: {
          isPublic: false,
          shareSlug: null,
          passwordHash: null,
          sharedAt: null,
        },
      })

      return NextResponse.json({
        folder: serializeFolder(updated),
        message: 'Sharing disabled for folder',
      })
    }

    let shareSlug = folder.shareSlug
    if (!shareSlug) {
      shareSlug = crypto.randomBytes(10).toString('hex')
    }

    let passwordHash = folder.passwordHash

    if (typeof password === 'string' && password.trim()) {
      const trimmed = password.trim()
      if (trimmed.length < 4) {
        return NextResponse.json(
          { error: 'Password must be at least 4 characters' },
          { status: 400 }
        )
      }
      passwordHash = await hashPassword(trimmed)
    } else if (removePassword) {
      passwordHash = null
    }

    const updated = await prisma.folder.update({
      where: { id },
      data: {
        isPublic: true,
        shareSlug,
        passwordHash,
        sharedAt: new Date(),
      },
    })

    return NextResponse.json({
      folder: serializeFolder(updated),
      message: 'Folder is now publicly shareable',
    })
  } catch (error) {
    console.error('Update folder share settings error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


