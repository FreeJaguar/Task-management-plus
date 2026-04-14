import { NextResponse } from 'next/server';
import { AuditAction, Role } from '@/generated/prisma';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/crypto';
import { getSessionFromCookies } from '@/lib/auth';
import { canManageUsers } from '@/lib/authorization';
import { createUserSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session || !canManageUsers(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const form = await req.formData();
  const parsed = createUserSchema.safeParse({
    name: form.get('name'),
    email: form.get('email'),
    password: form.get('password'),
    role: form.get('role')
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const passwordHash = hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: parsed.data.role as Role
    }
  });

  await prisma.auditLog.create({
    data: {
      action: AuditAction.CREATE,
      entityType: 'User',
      entityId: user.id,
      actorId: session.userId,
      metadata: `Created user ${user.email}`
    }
  });

  return NextResponse.redirect(new URL('/users', req.url));
}
