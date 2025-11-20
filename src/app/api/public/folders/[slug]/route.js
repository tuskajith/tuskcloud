import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword } from '@/lib/auth'

const folderSelect = {
  id: true,
  name: true,
  path: true,
  shareSlug: true,
  isPublic: true,
  passwordHash: true,
  sharedAt: true,
  user: {
    select: {
      employeeId: true,
    },
  },
  files: {
    orderBy: { uploadedAt: 'desc' },
    select: {
      id: true,
      fileName: true,
      fileSize: true,
      fileType: true,
      uploadedAt: true,
    },
  },
}

function serializeFolder(folder) {
  if (!folder) return null

  const { passwordHash, user, ...rest } = folder

  return {
    ...rest,
    owner: user ? { employeeId: user.employeeId } : null,
    hasPassword: Boolean(passwordHash),
  }
}

async function getSharedFolder(slug) {
  if (!slug) return null
  return prisma.folder.findFirst({
    where: { shareSlug: slug, isPublic: true },
    select: folderSelect,
  })
}

export async function GET(request, { params }) {
  try {
    const { slug } = await params
    const folder = await getSharedFolder(slug)

    if (!folder) {
      return NextResponse.json({ error: 'Shared folder not found' }, { status: 404 })
    }

    if (folder.passwordHash) {
      return NextResponse.json(
        {
          error: 'Password required',
          requiresPassword: true,
          folder: {
            name: folder.name,
          },
        },
        { status: 403 }
      )
    }

    return NextResponse.json({ folder: serializeFolder(folder) })
  } catch (error) {
    console.error('Public folder fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request, { params }) {
  try {
    const { slug } = await params
    const { password } = await request.json()

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ error: 'Password is required' }, { status: 400 })
    }

    const folder = await getSharedFolder(slug)

    if (!folder) {
      return NextResponse.json({ error: 'Shared folder not found' }, { status: 404 })
    }

    if (!folder.passwordHash) {
      return NextResponse.json({ folder: serializeFolder(folder) })
    }

    const isValid = await verifyPassword(password.trim(), folder.passwordHash)

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 403 })
    }

    return NextResponse.json({ folder: serializeFolder(folder) })
  } catch (error) {
    console.error('Public folder unlock error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


