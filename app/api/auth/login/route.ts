import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/crypto';
import { authCookieConfig, signSession } from '@/lib/auth';
import { loginSchema } from '@/lib/validation';
import { AuditAction } from '@/generated/prisma';

export async function POST(req: Request) {
  const form = await req.formData();
  const parsed = loginSchema.safeParse({
    email: form.get('email'),
    password: form.get('password')
  });

  if (!parsed.success) {
    return NextResponse.redirect(new URL('/login?error=validation', req.url));
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.redirect(new URL('/login?error=credentials', req.url));
  }

  const valid = verifyPassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.redirect(new URL('/login?error=credentials', req.url));
  }

  const token = signSession({
    userId: user.id,
    role: user.role,
    email: user.email,
    name: user.name
  });

  await prisma.auditLog.create({
    data: {
      action: AuditAction.LOGIN,
      entityType: 'User',
      entityId: user.id,
      actorId: user.id,
      metadata: 'User login'
    }
  });

  const res = NextResponse.redirect(new URL('/dashboard', req.url));
  res.cookies.set(authCookieConfig(token));
  return res;
}
