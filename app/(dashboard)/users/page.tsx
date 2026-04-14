import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSessionFromCookies } from '@/lib/auth';

export default async function UsersPage() {
  const session = await getSessionFromCookies();
  if (session?.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });

  return (
    <section className="grid">
      <div className="card">
        <h3>Create user</h3>
        <form action="/api/users" method="post" className="grid">
          <label>Name<input name="name" minLength={2} required /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label>Password<input name="password" type="password" minLength={8} required /></label>
          <label>Role
            <select name="role" defaultValue="EMPLOYEE">
              <option>ADMIN</option><option>MANAGER</option><option>EMPLOYEE</option>
            </select>
          </label>
          <button type="submit">Create user</button>
        </form>
      </div>

      <div className="card">
        <h3>User list</h3>
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td>{user.role}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
