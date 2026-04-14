import { prisma } from '@/lib/prisma';
import { getSessionFromCookies } from '@/lib/auth';

export default async function ProjectsPage() {
  const session = await getSessionFromCookies();
  const projects = await prisma.project.findMany({
    include: { createdBy: true, _count: { select: { tasks: true } } },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <section className="grid">
      {(session?.role === 'ADMIN' || session?.role === 'MANAGER') && (
        <div className="card">
          <h3>Create project</h3>
          <form action="/api/projects" method="post" className="grid">
            <label>Name<input name="name" minLength={2} maxLength={120} required /></label>
            <label>Description<textarea name="description" maxLength={500} /></label>
            <button type="submit">Create project</button>
          </form>
        </div>
      )}
      <div className="card">
        <h3>Project list</h3>
        {projects.length === 0 ? (
          <p className="empty">No projects yet. Create the first one.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Name</th><th>Owner</th><th>Tasks</th></tr></thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>{project.name}</td>
                  <td>{project.createdBy.name}</td>
                  <td>{project._count.tasks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
