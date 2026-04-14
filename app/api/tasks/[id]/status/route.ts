import { NextResponse } from 'next/server';
import { AuditAction, TaskStatus } from '@/generated/prisma';
import { prisma } from '@/lib/prisma';
import { getSessionFromCookies } from '@/lib/auth';
import { updateTaskStatusSchema } from '@/lib/validation';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;
  const form = await req.formData();
  const parsed = updateTaskStatusSchema.safeParse({ status: form.get('status') });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  const isPrivileged = session.role === 'ADMIN' || session.role === 'MANAGER';
  const isAssignee = existing.assigneeId === session.userId;
  if (!isPrivileged && !isAssignee) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const updated = await prisma.task.update({
    where: { id },
    data: { status: parsed.data.status as TaskStatus }
  });

  await prisma.taskHistory.create({
    data: {
      taskId: updated.id,
      changedById: session.userId,
      field: 'status',
      previousValue: existing.status,
      newValue: updated.status,
      note: 'Task status updated'
    }
  });

  await prisma.auditLog.create({
    data: {
      action: AuditAction.STATUS_CHANGE,
      entityType: 'Task',
      entityId: updated.id,
      actorId: session.userId,
      metadata: `Task status changed ${existing.status} -> ${updated.status}`
    }
  });

  return NextResponse.redirect(new URL('/tasks', req.url));
}
