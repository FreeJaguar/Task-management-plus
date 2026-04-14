import { prisma } from '@/lib/prisma';

export default async function DashboardPage() {
  const [users, projects, tasks, overdue] = await Promise.all([
    prisma.user.count(),
    prisma.project.count(),
    prisma.task.count(),
    prisma.task.count({ where: { dueDate: { lt: new Date() }, status: { not: 'DONE' } } })
  ]);

  return (
    <section className="grid grid-2">
      <div className="card"><h3>Users</h3><p>{users}</p></div>
      <div className="card"><h3>Projects</h3><p>{projects}</p></div>
      <div className="card"><h3>Tasks</h3><p>{tasks}</p></div>
      <div className="card"><h3>Overdue</h3><p>{overdue}</p></div>
    </section>
  );
}
