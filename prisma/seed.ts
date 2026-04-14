import { PrismaClient, Role, AuditAction } from '../generated/prisma';
import { hashPassword } from '../lib/crypto';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com';
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'password123';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin user already exists: ${email}`);
    return;
  }

  const passwordHash = hashPassword(password);
  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email,
      passwordHash,
      role: Role.ADMIN
    }
  });

  await prisma.auditLog.create({
    data: {
      action: AuditAction.CREATE,
      entityType: 'User',
      entityId: admin.id,
      actorId: admin.id,
      metadata: 'Seeded initial admin account'
    }
  });

  console.log(`Seeded admin: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
