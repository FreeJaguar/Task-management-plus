import Link from 'next/link';
import { Role } from '@/generated/prisma';

export function NavBar({ role }: { role: Role }) {
  return (
    <nav className="nav">
      <Link href="/dashboard">Dashboard</Link>
      <Link href="/projects">Projects</Link>
      <Link href="/tasks">Tasks</Link>
      {role === 'ADMIN' && <Link href="/users">Users</Link>}
      {(role === 'ADMIN' || role === 'MANAGER') && <Link href="/audit">Audit</Link>}
      <form action="/api/auth/logout" method="post">
        <button type="submit">Logout</button>
      </form>
    </nav>
  );
}
