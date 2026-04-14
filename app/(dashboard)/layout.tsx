import { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import { NavBar } from '@/components/NavBar';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSessionFromCookies();

  if (!session) {
    redirect('/login');
  }

  return (
    <main className="container">
      <h1>Task Management Plus</h1>
      <p>Welcome, {session.name} ({session.role})</p>
      <NavBar role={session.role} />
      {children}
    </main>
  );
}
