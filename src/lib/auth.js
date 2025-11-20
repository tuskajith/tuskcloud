import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function hashPassword(password) {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword)
}

export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      employeeId: user.employeeId,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

export async function authenticateUser(employeeId, password) {
  const user = await prisma.user.findUnique({
    where: { employeeId },
  })

  if (!user) {
    return null
  }

  const isValid = await verifyPassword(password, user.password)
  if (!isValid) {
    return null
  }

  return {
    id: user.id,
    employeeId: user.employeeId,
    role: user.role,
    storageLimit: user.storageLimit,
    storageUsed: user.storageUsed,
  }
}

export async function getCurrentUser(token) {
  if (!token) return null

  const decoded = verifyToken(token)
  if (!decoded) return null

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: {
      id: true,
      employeeId: true,
      role: true,
      storageLimit: true,
      storageUsed: true,
    },
  })

  return user
}

