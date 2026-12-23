'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { getCurrentUser, signOut, type AppUser } from '@/lib/auth';

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    getCurrentUser().then((u) => {
      if (!u) { router.replace('/login'); return; }
      setUser(u);
      setChecking(false);
    });
  }, [router]);

  async function logout() {
    await signOut();
    router.replace('/');
  }

  if (checking) return null;
  if (!user) return null;

  return (
    <>
      <SiteHeader subtitle={`Welcome back, ${user.username}`} />
      <main>
        <section className="hero">
          <h2>Ready to Conquer?</h2>
          <p>Choose a module to continue your personalized learning journey.</p>
          <Link href="/practice" className="btn">Practice</Link>
          <Link href="/notebook" className="btn">My Notebook</Link>
          <span className="btn coming-soon" title="Coming soon">Conquer (soon)</span>
          <Link href="/dashboard" className="btn">Dashboard</Link>
        </section>
        <div className="logout-row">
          <button onClick={logout} className="btn btn-secondary" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
            Logout
          </button>
        </div>
      </main>
    </>
  );
}