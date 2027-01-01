'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { supabase } from '@/lib/supabase';

type SkillInfo = {
  id: number;
  topic: string;
  skill_name: string;
};

type AttemptRow = {
  skill_id: number | null;
  score_ratio: number | null;
  is_correct: boolean | null;
};

type SkillStat = {
  skill_id: number;
  topic: string;
  skill_name: string;
  attempts: number;
  avgScore: number; // 0..1
  correctCount: number;
  mastered: boolean;
  needsWork: boolean;
};

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<SkillStat[]>([]);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [overallAvg, setOverallAvg] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.replace('/login');
          return;
        }

        const [attemptsRes, skillsRes] = await Promise.all([
          supabase
            .from('attempts')
            .select('skill_id, score_ratio, is_correct')
            .eq('user_id', user.id),
          supabase
            .from('topic_skills')
            .select('id, topic, skill_name')
            .order('topic', { ascending: true })
            .order('skill_name', { ascending: true }),
        ]);

        if (attemptsRes.error) throw new Error(attemptsRes.error.message);
        if (skillsRes.error) throw new Error(skillsRes.error.message);

        const attempts = (attemptsRes.data ?? []) as AttemptRow[];
        const skills = (skillsRes.data ?? []) as SkillInfo[];

        const bySkill = new Map<number, AttemptRow[]>();
        for (const a of attempts) {
          if (a.skill_id == null) continue;
          if (!bySkill.has(a.skill_id)) bySkill.set(a.skill_id, []);
          bySkill.get(a.skill_id)!.push(a);
        }

        const list: SkillStat[] = skills.map((s) => {
          const rows = bySkill.get(s.id) ?? [];
          const ratios = rows
            .map((r) => (typeof r.score_ratio === 'number' ? r.score_ratio : null))
            .filter((v): v is number => v !== null);
          const avg =
            ratios.length > 0
              ? ratios.reduce((a, b) => a + b, 0) / ratios.length
              : 0;
          const correctCount = rows.filter((r) => r.is_correct === true).length;
          return {
            skill_id: s.id,
            topic: s.topic,
            skill_name: s.skill_name,
            attempts: rows.length,
            avgScore: avg,
            correctCount,
            mastered: rows.length > 0 && avg >= 0.8,
            needsWork: rows.length > 0 && avg < 0.6,
          };
        });

        // Showing the one with attempt first
        list.sort((a, b) => {
          if (b.attempts !== a.attempts) return b.attempts - a.attempts;
          return a.topic.localeCompare(b.topic) || a.skill_name.localeCompare(b.skill_name);
        });

        setStats(list);
        setTotalAttempts(attempts.length);
        const allRatios = attempts
          .map((r) => r.score_ratio)
          .filter((v): v is number => typeof v === 'number');
        setOverallAvg(
          allRatios.length > 0
            ? allRatios.reduce((a, b) => a + b, 0) / allRatios.length
            : null
        );
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const mastered = stats.filter((s) => s.mastered);
  const needWork = stats.filter((s) => s.needsWork);
  const noData = stats.filter((s) => s.attempts === 0);

  return (
    <>
      <SiteHeader subtitle="Dashboard" />
      <main>
        <div className="card">
          <h2 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>
            Your Skill Progress
          </h2>

          {loading && (
            <p style={{ color: 'var(--color-text-light)' }}>Loading your progress...</p>
          )}

          {error && (
            <div className="feedback feedback-wrong" style={{ display: 'block' }}>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Overview */}
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Attempts</h3>
                  <div className="value">{totalAttempts}</div>
                </div>
                <div className="stat-card">
                  <h3>Overall Score</h3>
                  <div className="value">
                    {overallAvg === null ? '—' : `${Math.round(overallAvg * 100)}%`}
                  </div>
                </div>
                <div className="stat-card">
                  <h3>Mastered Skills</h3>
                  <div className="value">{mastered.length}</div>
                </div>
                <div className="stat-card">
                  <h3>Needs Work</h3>
                  <div className="value">{needWork.length}</div>
                </div>
              </div>

              {totalAttempts === 0 && (
                <div className="feedback" style={{ display: 'block', marginTop: '1rem', background: 'var(--color-bg-card-alt)', borderLeft: '4px solid var(--color-border-strong)', color: 'var(--color-text)' }}>
                  <p>No attempts yet. Go to Practice and answer a few questions to build your dashboard.</p>
                </div>
              )}

              {/* Skill List */}
              {Object.entries(
              stats.reduce<Record<string, SkillStat[]>>((acc, s) => {
                  (acc[s.topic] ||= []).push(s);
                  return acc;
              }, {})
              ).map(([topic, list]) => (
              <div key={topic} style={{ marginTop: '2rem' }}>
                  <h3
                  style={{
                      color: 'var(--color-primary)',
                      marginBottom: '0.75rem',
                      textTransform: 'capitalize',
                      borderBottom: '1px dashed var(--color-border)',
                      paddingBottom: '0.4rem',
                  }}
                  >
                  {topic.replace(/_/g, ' ')}
                  </h3>
  
                  {list.map((s) => (
                  <div
                      key={s.skill_id}
                      style={{
                      marginTop: '0.75rem',
                      padding: '1rem',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius)',
                      background: 'var(--color-bg-card-alt)',
                      }}
                  >
                      <div
                      style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.5rem',
                      }}
                      >
                      <strong style={{ color: 'var(--color-primary)' }}>
                          {s.skill_name.replace(/_/g, ' ')}
                      </strong>
                      <span
                          className="badge"
                          style={{
                          background: s.mastered
                              ? 'var(--color-success-bg)'
                              : s.needsWork
                              ? 'var(--color-error-bg)'
                              : 'var(--color-bg-badge)',
                          color: s.mastered
                              ? 'var(--color-success-dark)'
                              : s.needsWork
                              ? 'var(--color-error-dark)'
                              : 'var(--color-primary)',
                          }}
                      >
                          {s.attempts === 0
                          ? 'No data'
                          : s.mastered
                          ? 'Mastered'
                          : s.needsWork
                          ? 'Needs work'
                          : 'In progress'}
                      </span>
                      </div>

                      {/* progress bar */}
                      <div
                      style={{
                          marginTop: '0.6rem',
                          height: '10px',
                          background: 'var(--color-border-light)',
                          borderRadius: '999px',
                          overflow: 'hidden',
                      }}
                      >
                      <div
                          style={{
                          width: `${Math.round(s.avgScore * 100)}%`,
                          height: '100%',
                          background: s.mastered
                              ? 'var(--color-success)'
                              : s.needsWork
                              ? 'var(--color-error)'
                              : 'var(--color-accent)',
                          transition: 'width 0.3s',
                          }}
                      />
                      </div>

                      <div
                      style={{
                          marginTop: '0.4rem',
                          fontSize: '0.85rem',
                          color: 'var(--color-text-muted)',
                      }}
                      >
                      {s.attempts === 0
                          ? 'Not attempted yet'
                          : `${Math.round(s.avgScore * 100)}% average · ${s.attempts} attempt${
                              s.attempts > 1 ? 's' : ''
                          } · ${s.correctCount} fully correct`}
                      </div>
                  </div>
                  ))}
              </div>
              ))}

              {stats.length > 0 && (
                <div style={{ marginTop: '2rem' }}>
                  <Link href="/conquer" className="btn">Practice Weak Skills</Link>
                </div>
              )}
            </>
          )}

          <div style={{ marginTop: '2rem' }}>
            <Link href="/home" className="btn">← Back</Link>
          </div>
        </div>
      </main>
    </>
  );
}