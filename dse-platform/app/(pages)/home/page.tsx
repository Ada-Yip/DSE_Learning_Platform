'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { supabase } from '@/lib/supabase';
import { getCurrentUser, signOut, type AppUser } from '@/lib/auth';

type HomeStats = {
  attempted: number;
  accuracy: number | null;
  streak: number | null;
  lastSession: string | null;
};

const MODULES = [
  {
    num: '01',
    title: 'Practice',
    desc: 'Generate or pick skill-specific questions and get AI marking.',
    href: '/select',
  },
  {
    num: '02',
    title: 'My Notebook',
    desc: 'Revisit flagged mistakes, study materials and personal notes.',
    href: '/notebook',
  },
  {
    num: '03',
    title: 'Conquer',
    desc: 'Generate study material for weak skills, then verify with practice.',
    href: '/conquer',
  },
  {
    num: '04',
    title: 'Dashboard',
    desc: 'Review skill accuracy and focus on the areas that need work.',
    href: '/dashboard',
  },
];

function daysToDSE() {
  const target = new Date('2027-04-06T00:00:00+08:00').getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((target - now) / (1000 * 60 * 60 * 24)));
}

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [stats, setStats] = useState<HomeStats>({ attempted: 0, accuracy: null, streak: null, lastSession: null });

  useEffect(() => {
    (async () => {
      const u = await getCurrentUser();
      if (!u) { router.replace('/login'); return; }
      setUser(u);
      setChecking(false);

      const { data: attempts } = await supabase
        .from('attempts')
        .select('score_ratio, is_correct, created_at, question_id, skill_id')
        .eq('user_id', u.uid)
        .order('created_at', { ascending: false });

      const rows = attempts ?? [];
      const ratios = rows.map((r: any) => r.score_ratio).filter((v: any): v is number => typeof v === 'number');
      const acc = ratios.length ? ratios.reduce((a, b) => a + b, 0) / ratios.length : null;

      let streak: number | null = null;
      if (rows.length > 0) {
        const days = Array.from(new Set(rows.map((r: any) => new Date(r.created_at).toISOString().slice(0, 10)))).sort().reverse();
        let s = 1;
        for (let i = 0; i < days.length - 1; i++) {
          const d1 = new Date(days[i]).getTime();
          const d2 = new Date(days[i + 1]).getTime();
          if (d1 - d2 === 86400000) s++; else break;
        }
        streak = s;
      }

      let lastSession: string | null = null;
      if (rows.length > 0 && rows[0].skill_id != null) {
        const { data: sk } = await supabase
          .from('topic_skills')
          .select('skill_name, topic')
          .eq('id', rows[0].skill_id)
          .maybeSingle();
        if (sk) lastSession = `${sk.topic.replace(/_/g, ' ')} · ${sk.skill_name.replace(/_/g, ' ')}`;
      }

      setStats({ attempted: rows.length, accuracy: acc, streak, lastSession });
    })();
  }, [router]);

  async function logout() {
    await signOut();
    router.replace('/');
  }

  if (checking || !user) return null;

  return (
    <>
      <SiteHeader subtitle={`Welcome back, ${user.username}`} />
      <main>
        <div className="home-stats">
          <div><span>HKDSE 2027</span><strong>{daysToDSE()} Days</strong></div>
          <div><span>Attempted</span><strong>{stats.attempted}</strong></div>
          <div><span>Streak</span><strong>{stats.streak ?? '—'}{stats.streak ? ' Days' : ''}</strong></div>
          <div><span>Accuracy</span><strong>{stats.accuracy != null ? `${Math.round(stats.accuracy * 100)}%` : '—'}</strong></div>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          <h2 style={{ textAlign: 'center', color: 'var(--color-primary)' }}>Ready for Revision?</h2>
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
            Choose a module to continue your learning journey.
          </p>

          <div className="home-modules">
            {MODULES.map((m) => (
              <Link key={m.num} href={m.href} className="home-module">
                <span className="num">{m.num}</span>
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
                <span className="open">Open →</span>
              </Link>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button onClick={logout} className="btn btn-secondary" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
            Sign out
          </button>
        </div>
      </main>
    </>
  );
}