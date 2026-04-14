import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSessionFromCookies } from '@/lib/auth';

export default async function AuditPage() {
  const session = await getSessionFromCookies();
  if (session?.role !== 'ADMIN' && session?.role !== 'MANAGER') {
    redirect('/dashboard');
  }

  const logs = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: 'desc' },
    take: 100
  });

  return (
    <section className="card">
      <h3>Audit log</h3>
      {logs.length === 0 ? (
        <p className="empty">No audit records yet.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Entity</th><th>Metadata</th></tr></thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{log.createdAt.toISOString()}</td>
                <td>{log.actor?.email ?? 'system'}</td>
                <td>{log.action}</td>
                <td>{log.entityType} ({log.entityId.slice(0, 8)})</td>
                <td>{log.metadata ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
