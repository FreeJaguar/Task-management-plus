import { prisma } from '@/lib/prisma';
import { getSessionFromCookies } from '@/lib/auth';

export default async function TasksPage() {
  const session = await getSessionFromCookies();
  if (!session) return null;

  const canAssign = session.role === 'ADMIN' || session.role === 'MANAGER';

  const [projects, employees, tasks] = await Promise.all([
    prisma.project.findMany({ orderBy: { name: 'asc' } }),
    prisma.user.findMany({ where: { role: 'EMPLOYEE' }, orderBy: { name: 'asc' } }),
    prisma.task.findMany({
      where: canAssign ? {} : { assigneeId: session.userId },
      include: { project: true, assignee: true },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  return (
    <section className="grid">
      {canAssign && (
        <div className="card">
          <h3>Create task</h3>
          <form action="/api/tasks" method="post" className="grid">
            <label>Title<input name="title" minLength={2} required /></label>
            <label>Description<textarea name="description" /></label>
            <label>Project
              <select name="projectId" required>
                <option value="">Select project</option>
                {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select>
            </label>
            <label>Assignee
              <select name="assigneeId">
                <option value="">Unassigned</option>
                {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}
              </select>
            </label>
            <div className="grid grid-2">
              <label>Status
                <select name="status" defaultValue="TODO">
                  <option>TODO</option><option>IN_PROGRESS</option><option>BLOCKED</option><option>DONE</option>
                </select>
              </label>
              <label>Priority
                <select name="priority" defaultValue="MEDIUM">
                  <option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>URGENT</option>
                </select>
              </label>
            </div>
            <label>Due date<input name="dueDate" type="date" /></label>
            <button type="submit">Create task</button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Tasks</h3>
        {tasks.length === 0 ? (
          <p className="empty">No tasks found.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Task</th><th>Project</th><th>Status</th><th>Priority</th><th>Assignee</th><th>Update</th></tr></thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>{task.title}</td>
                  <td>{task.project.name}</td>
                  <td><span className={`badge ${task.status}`}>{task.status}</span></td>
                  <td>{task.priority}</td>
                  <td>{task.assignee?.name ?? 'Unassigned'}</td>
                  <td>
                    <form action={`/api/tasks/${task.id}/status`} method="post">
                      <select name="status" defaultValue={task.status}>
                        <option>TODO</option><option>IN_PROGRESS</option><option>BLOCKED</option><option>DONE</option>
                      </select>
                      <button type="submit" style={{ marginTop: 6 }}>Save</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
