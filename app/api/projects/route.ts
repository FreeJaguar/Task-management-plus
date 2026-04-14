import { NextResponse } from 'next/server';
import { AuditAction } from '@/generated/prisma';
import { prisma } from '@/lib/prisma';
import { getSessionFromCookies } from '@/lib/auth';
import { canCreateProjects } from '@/lib/authorization';
import { createProjectSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session || !canCreateProjects(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const form = await req.formData();
  const parsed = createProjectSchema.safeParse({
    name: form.get('name'),
    description: form.get('description') || undefined
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const project = await prisma.project.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      createdById: session.userId
    }
  });

  await prisma.auditLog.create({
    data: {
      action: AuditAction.CREATE,
      entityType: 'Project',
      entityId: project.id,
      actorId: session.userId,
      metadata: `Created project ${project.name}`
    }
  });

  return NextResponse.redirect(new URL('/projects', req.url));
}
