'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { supabase } from '@/lib/supabase';

type NBRow = {
  id: number;
  item_type: 'question' | 'material';
  item_id: number;
  skill_id: number | null;
  title: string | null;
  preview: string | null;
  created_at: string;
  topic_skills?: { skill_name: string; topic: string } | null;

    };

export default function NotebookPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [items, setItems] = useState<NBRow[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { router.replace('/login'); return; }
        const { data, error } = await supabase
          .from('notebooks')
          .select('id, item_type, item_id, skill_id, title, preview, created_at, topic_skills(skill_name, topic)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (error) throw new Error(error.message);
        setItems((data ?? []) as unknown as NBRow[]);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const grouped = items.reduce<Record<string, NBRow[]>>((acc, r) => {
    const key = r.topic_skills?.topic ?? 'other';
    (acc[key] ||= []).push(r);
    return acc;
  }, {});

  return (
    <>
      <SiteHeader subtitle="My Notebook" />
      <main>
        <div className="card">
          <h2 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>Notebook</h2>
          {loading && <p style={{ color: 'var(--color-text-light)' }}>Loading...</p>}
          {error && <div className="feedback feedback-wrong" style={{ display: 'block' }}><p>{error}</p></div>}

          {!loading && items.length === 0 && (
            <p style={{ color: 'var(--color-text-light)' }}>
              Nothing saved yet. Star a question or study material to keep it here.
            </p>
          )}

          {Object.entries(grouped).map(([topic, list]) => (
            <div key={topic} style={{ marginTop: '1.5rem' }}>
              <h3
                style={{
                  color: 'var(--color-primary)',
                  textTransform: 'capitalize',
                  borderBottom: '1px dashed var(--color-border)',
                  paddingBottom: '0.4rem',
                }}
              >
                {topic.replace(/_/g, ' ')}
              </h3>
              {list.map((r) => (
                <Link
                  key={r.id}
                  href={`/notebook/${r.id}`}
                  style={{
                    display: 'block',
                    textDecoration: 'none',
                    color: 'inherit',
                    marginTop: '0.75rem',
                    padding: '0.75rem 1rem',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius)',
                    background: 'var(--color-bg-card-alt)',
                  }}
                >
                  <div style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>
                    {r.title || (r.item_type === 'material' ? 'Study Material' : 'Question')}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.topic_skills?.skill_name ? `${r.topic_skills.skill_name.replace(/_/g, ' ')} · ` : ''}
                    {r.preview || ''}
                  </div>
                </Link>
              ))}
            </div>
          ))}

          <div style={{ marginTop: '2rem' }}>
            <Link href="/home" className="btn">← Back</Link>
          </div>
        </div>
      </main>
    </>
  );
}