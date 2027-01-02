'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { supabase } from '@/lib/supabase';
import { isNotebookItem, addNotebookItem, removeNotebookItem } from '@/lib/notebook';

type SkillInfo = { id: number; topic: string; skill_name: string; description?: string };
type AttemptRow = { skill_id: number | null; score_ratio: number | null; is_correct: boolean | null };
type SkillStat = SkillInfo & { attempts: number; avgScore: number; needsWork: boolean; notStarted: boolean };

export default function ConquerPage() {
  const router = useRouter();
  const params = useSearchParams();
  const skillIdParam = params.get('skill_id');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<SkillStat[]>([]);
  const [skill, setSkill] = useState<SkillInfo | null>(null);

  const [materialHtml, setMaterialHtml] = useState('');
  const [loadingMaterial, setLoadingMaterial] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [materialId, setMaterialId] = useState<number | null>(null);
  const [isStarred, setIsStarred] = useState(false);


  // Read user's attempts to determine skills to conquer
  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { router.replace('/login'); return; }
        setUserId(user.id);

        const [attemptsRes, skillsRes] = await Promise.all([
          supabase.from('attempts').select('skill_id, score_ratio, is_correct').eq('user_id', user.id),
          supabase.from('topic_skills').select('id, topic, skill_name, description').order('topic').order('skill_name'),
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
          const ratios = rows.map((r) => r.score_ratio).filter((v): v is number => typeof v === 'number');
          const avg = ratios.length ? ratios.reduce((a, b) => a + b, 0) / ratios.length : 0;
          return {
            ...s,
            attempts: rows.length,
            avgScore: avg,
            needsWork: rows.length > 0 && avg < 0.6,
            notStarted: rows.length === 0,
          };
        });
        setStats(list);

        if (skillIdParam) {
          const found = skills.find((s) => s.id === Number(skillIdParam));
          if (found) setSkill(found);
        }
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, [router, skillIdParam]);

  // Check if isNotebookItem
  useEffect(() => {
    (async () => {
      if (!materialId || !userId) {
        setIsStarred(false);
        return;
      }
      try {
        setIsStarred(await isNotebookItem(userId, 'material', materialId));
      } catch {
        setIsStarred(false);
      }
    })();
  }, [materialId, userId]);

  const generateMaterial = useCallback(async (s: SkillInfo, force = false) => {
    setLoadingMaterial(true);
    setError('');
    setMaterialHtml('');
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error('Not logged in');
      const res = await fetch('/api/study-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: s.topic, skill: s.skill_name, user_id: userId, force: !!force }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate material');
      setMaterialHtml(data.html || '');
      setMaterialId(data.id != null ? Number(data.id) : null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingMaterial(false);
    }
  }, []);

  // Star question - Stored to Notebook
  async function toggleStar() {
    if (!materialId || !userId || !skill) return;
    try {
      if (isStarred) {
        await removeNotebookItem(userId, 'material', materialId);
        setIsStarred(false);
      } else {
        await addNotebookItem({
          userId,
          itemType: 'material',
          itemId: materialId,
          skillId: skill.id,
          title: `Study Material · ${skill.skill_name.replace(/_/g, ' ')}`,
          preview: 'Study material',
        });
        setIsStarred(true);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => { if (skill) generateMaterial(skill); }, [skill, generateMaterial]);
  const weak = stats.filter((s) => s.needsWork);
  const notStarted = stats.filter((s) => s.notStarted);

  if (skillIdParam && skill) {
    return (
      <>
        <SiteHeader subtitle="Conquer" />
        <main>
          <div className="card">
            <div className="quiz-header">
              <span>{skill.topic.replace(/_/g, ' ')}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge">{skill.skill_name.replace(/_/g, ' ')}</span>
                {materialId && (
                  <button
                    type="button"
                    onClick={toggleStar}
                    title={isStarred ? 'Remove from notebook' : 'Add to notebook'}
                    style={{
                      background: 'none', border: 'none', fontSize: '1.5rem',
                      lineHeight: 1, cursor: 'pointer',
                      color: isStarred ? '#d4a017' : 'var(--color-text-light)',
                      padding: '0 0.25rem',
                    }}
                  >
                    {isStarred ? '★' : '☆'}
                  </button>
                )}
              </span>
            </div>

            <h2 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Study Material</h2>

            {loadingMaterial && <p style={{ color: 'var(--color-text-light)' }}>Preparing your study material...</p>}
            {error && <div className="feedback feedback-wrong" style={{ display: 'block' }}><p>{error}</p></div>}

            {materialHtml && (
              <div style={{ marginTop: '1rem' }}>
                <iframe
                  title="Study material"
                  srcDoc={materialHtml}
                  sandbox="allow-scripts allow-same-origin"
                  style={{
                    width: '100%', height: '620px',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius)', background: '#fff',
                  }}
                />
              </div>
            )}

            <div className="quiz-actions" style={{ marginTop: '1.5rem' }}>
              <button className="btn" onClick={() => generateMaterial(skill, true)} disabled={loadingMaterial}>
                Regenerate Material
              </button>
              <Link href={`/practice?skill_id=${skill.id}`} className="btn">Start Verification Practice →</Link>
              <Link href="/conquer" className="btn btn-secondary">← Back</Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader subtitle="Conquer" />
      <main>
        <div className="card">
          <h2 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Conquer Your Weaknesses</h2>

          {loading && <p style={{ color: 'var(--color-text-light)' }}>Loading...</p>}
          {error && <div className="feedback feedback-wrong" style={{ display: 'block' }}><p>{error}</p></div>}

          {!loading && stats.length === 0 && (
            <p style={{ color: 'var(--color-text-light)' }}>No skills found.</p>
          )}

          {Object.entries(
            stats.reduce<Record<string, SkillStat[]>>((acc, s) => {
              (acc[s.topic] ||= []).push(s);
              return acc;
            }, {})
          ).map(([topic, list]) => {
            const weakInTopic = list.filter((s) => s.needsWork);
            const notStartedInTopic = list.filter((s) => s.notStarted);
            if (weakInTopic.length === 0 && notStartedInTopic.length === 0) return null;
            return (
              <div key={topic} style={{ marginTop: '2rem' }}>
                <h3 style={{ color: 'var(--color-primary)', marginBottom: '0.5rem', textTransform: 'capitalize', borderBottom: '1px dashed var(--color-border)', paddingBottom: '0.4rem' }}>
                  {topic.replace(/_/g, ' ')}
                </h3>

                {weakInTopic.length > 0 && (
                  <>
                    <h4 style={{ color: 'var(--color-primary-dark)', margin: '0.75rem 0 0.5rem' }}>Needs Work</h4>
                    <div className="topics-grid">
                      {weakInTopic.map((s) => (
                        <Link key={s.id} href={`/conquer?skill_id=${s.id}`} className="topic-card" style={{ minHeight: 130 }}>
                          <h3 style={{ fontSize: '1.05rem', margin: 0 }}>{s.skill_name.replace(/_/g, ' ')}</h3>
                          <p style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
                            {Math.round(s.avgScore * 100)}% · {s.attempts} attempt{s.attempts > 1 ? 's' : ''}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </>
                )}

                {notStartedInTopic.length > 0 && (
                  <>
                    <h4 style={{ color: 'var(--color-primary-dark)', margin: '1rem 0 0.5rem' }}>Not Started</h4>
                    <div className="topics-grid">
                      {notStartedInTopic.map((s) => (
                        <Link key={s.id} href={`/conquer?skill_id=${s.id}`} className="topic-card" style={{ minHeight: 130 }}>
                          <h3 style={{ fontSize: '1.05rem', margin: 0 }}>{s.skill_name.replace(/_/g, ' ')}</h3>
                          <p style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>Start learning</p>
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}

          <div style={{ marginTop: '2rem' }}>
            <Link href="/home" className="btn">← Back</Link>
          </div>
        </div>
      </main>
    </>
  );
}