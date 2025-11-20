const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create admin user
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
  const adminEmployeeId = process.env.ADMIN_EMPLOYEE_ID || 'admin'
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10)

  const admin = await prisma.user.upsert({
    where: { employeeId: adminEmployeeId },
    update: {},
    create: {
      employeeId: adminEmployeeId,
      password: hashedAdminPassword,
      role: 'admin',
      storageLimit: 10737418240, // 10GB
      storageUsed: 0,
    },
  })

  console.log('Admin user created:', admin.employeeId)

  // Create a sample user (optional)
  const samplePassword = await bcrypt.hash('user123', 10)
  const sampleUser = await prisma.user.upsert({
    where: { employeeId: 'user001' },
    update: {},
    create: {
      employeeId: 'user001',
      password: samplePassword,
      role: 'user',
      storageLimit: 5368709120, // 5GB
      storageUsed: 0,
    },
  })

  console.log('Sample user created:', sampleUser.employeeId)
  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

