'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { supabase } from '@/lib/supabase';

type NBRow = {
  id: number;
  item_type: 'question' | 'material';
  item_id: number;
  title: string | null;
  edited_html: string | null;
};

export default function NotebookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [row, setRow] = useState<NBRow | null>(null);

  const [question, setQuestion] = useState<{ question_text: string; answer_text: string; explanation: string | null } | null>(null);
  const [materialHtml, setMaterialHtml] = useState('');
  const [editing, setEditing] = useState(false);
  const [draftHtml, setDraftHtml] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { router.replace('/login'); return; }

        const { data: nb, error: nbErr } = await supabase
          .from('notebooks')
          .select('id, item_type, item_id, title, edited_html')
          .eq('id', id)
          .eq('user_id', user.id)
          .maybeSingle();
        if (nbErr) throw new Error(nbErr.message);
        if (!nb) throw new Error('Notebook item not found');
        setRow(nb as NBRow);

        if (nb.item_type === 'question') {
          const { data: q, error: qErr } = await supabase
            .from('generated_questions')
            .select('question_text, answer_text, explanation')
            .eq('id', nb.item_id)
            .maybeSingle();
          if (qErr) throw new Error(qErr.message);
          setQuestion(q);
        } else {
          if (nb.edited_html) {
            setMaterialHtml(nb.edited_html);
          } else {
            const { data: m, error: mErr } = await supabase
              .from('study_materials')
              .select('html')
              .eq('id', nb.item_id)
              .maybeSingle();
            if (mErr) throw new Error(mErr.message);
            setMaterialHtml(m?.html ?? '');
          }
        }
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, router]);

  async function saveEdit() {
    if (!row) return;
    const { error } = await supabase
      .from('notebooks')
      .update({ edited_html: draftHtml, updated_at: new Date().toISOString() })
      .eq('id', row.id);
    if (error) { setError(error.message); return; }
    setMaterialHtml(draftHtml);
    setRow({ ...row, edited_html: draftHtml });
    setEditing(false);
  }

  async function removeItem() {
    if (!row) return;
    await supabase.from('notebooks').delete().eq('id', row.id);
    router.replace('/notebook');
  }

  return (
    <>
      <SiteHeader subtitle="Notebook" />
      <main>
        <div className="card">
          {loading && <p style={{ color: 'var(--color-text-light)' }}>Loading...</p>}
          {error && <div className="feedback feedback-wrong" style={{ display: 'block' }}><p>{error}</p></div>}

          {!loading && row && (
            <>
              <h2 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>
                {row.title || 'Notebook item'}
              </h2>

              {row.item_type === 'question' && question && (
                <>
                  <div style={{ whiteSpace: 'pre-wrap', marginBottom: '1rem' }}>{question.question_text}</div>
                  <div className="feedback feedback-correct" style={{ display: 'block', marginBottom: '1rem' }}>
                    <p><strong>Model Answer</strong></p>
                    <p style={{ whiteSpace: 'pre-wrap' }}>{question.answer_text}</p>
                  </div>
                  {question.explanation && (
                    <div className="feedback feedback-correct" style={{ display: 'block' }}>
                      <p><strong>Explanation</strong></p>
                      <p style={{ whiteSpace: 'pre-wrap' }}>{question.explanation}</p>
                    </div>
                  )}
                </>
              )}

              {row.item_type === 'material' && (
                <>
                  <div style={{ position: 'relative' }}>
                    <iframe
                      ref={iframeRef}
                      title="Saved study material"
                      srcDoc={materialHtml}
                      sandbox="allow-scripts allow-same-origin"
                      onLoad={(e) => {
                        const doc = (e.currentTarget as HTMLIFrameElement).contentDocument;
                        if (doc && !editing) doc.designMode = 'off';
                      }}
                      style={{ width: '100%', height: '620px', border: editing ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', borderRadius: 'var(--radius)', background: '#fff' }}
                    />
                  </div>

                  <div className="quiz-actions" style={{ marginTop: '1rem' }}>
                    {!editing ? (
                      <button
                        className="btn"
                        onClick={() => {
                          const doc = iframeRef.current?.contentDocument;
                          if (doc) {
                            doc.designMode = 'on';
                          }
                          setEditing(true);
                        }}
                      >
                        Edit Material
                      </button>
                    ) : (
                      <>
                        <button
                          className="btn"
                          onClick={async () => {
                            const doc = iframeRef.current?.contentDocument;
                            if (!doc) return;
                            const newHtml =
                              '<!doctype html>\n' + doc.documentElement.outerHTML;
                            const { error } = await supabase
                              .from('notebooks')
                              .update({
                                edited_html: newHtml,
                                updated_at: new Date().toISOString(),
                              })
                              .eq('id', row.id);
                            if (error) {
                              setError(error.message);
                              return;
                            }
                            doc.designMode = 'off';
                            setMaterialHtml(newHtml);
                            setRow({ ...row, edited_html: newHtml });
                            setEditing(false);
                          }}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-secondary"
                          onClick={() => {
                            const ifr = iframeRef.current;
                            if (!ifr) return;
                            const doc = ifr.contentDocument;
                            if (doc) doc.designMode = 'off';
                            ifr.srcdoc = materialHtml;
                            setEditing(false);
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}

              <div className="quiz-actions" style={{ marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" onClick={removeItem}>Remove from Notebook</button>
                <Link href="/notebook" className="btn">← Back</Link>
              </div>
            </>
          )}

          {!loading && !row && !error && (
            <p style={{ color: 'var(--color-text-light)' }}>Not found.</p>
          )}
        </div>
      </main>
    </>
  );
}