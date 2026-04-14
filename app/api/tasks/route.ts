import { NextResponse } from 'next/server';
import { AuditAction, TaskPriority, TaskStatus } from '@/generated/prisma';
import { prisma } from '@/lib/prisma';
import { getSessionFromCookies } from '@/lib/auth';
import { canAssignTasks } from '@/lib/authorization';
import { createTaskSchema } from '@/lib/validation';

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session || !canAssignTasks(session.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const form = await req.formData();
  const parsed = createTaskSchema.safeParse({
    title: form.get('title'),
    description: form.get('description') || undefined,
    projectId: form.get('projectId'),
    assigneeId: form.get('assigneeId') || undefined,
    dueDate: form.get('dueDate') || undefined,
    status: form.get('status'),
    priority: form.get('priority')
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      projectId: parsed.data.projectId,
      assigneeId: parsed.data.assigneeId,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      status: parsed.data.status as TaskStatus,
      priority: parsed.data.priority as TaskPriority
    }
  });

  await prisma.taskHistory.create({
    data: {
      taskId: task.id,
      changedById: session.userId,
      field: 'created',
      newValue: JSON.stringify({ status: task.status, priority: task.priority }),
      note: 'Task created'
    }
  });

  await prisma.auditLog.create({
    data: {
      action: AuditAction.CREATE,
      entityType: 'Task',
      entityId: task.id,
      actorId: session.userId,
      metadata: `Created task ${task.title}`
    }
  });

  return NextResponse.redirect(new URL('/tasks', req.url));
}
