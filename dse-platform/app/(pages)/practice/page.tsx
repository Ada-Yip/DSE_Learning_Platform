'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import DiagramRenderer from '@/components/DiagramRenderer';
import SiteHeader from '@/components/SiteHeader';
import { supabase } from '@/lib/supabase';
import { isNotebookItem, addNotebookItem, removeNotebookItem } from '@/lib/notebook';

type SkillInfo = { id: number; topic: string; skill_name: string };

type Question = {
  id: number;
  question: string;
  answer: string;
  explanation: string;
  diagram?: any;
};

type QuestionListItem = {
  id: number;
  question_text: string;
  created_at: string;
};

type PartResult = {
  part: string;
  student: string;
  model: string;
  correct: boolean;
};

type GradeResult = {
  is_correct: boolean | null;
  score: string;
  feedback: string;
  part_results?: PartResult[];
};

type Mode = 'choose' | 'pick' | 'answer';

export default function PracticePage() {
  const router = useRouter();
  const params = useSearchParams();
  const skillId = params.get('skill_id');
  const requestSeq = useRef(0);

  const [skillInfo, setSkillInfo] = useState<SkillInfo | null>(null);
  const [mode, setMode] = useState<Mode>('choose');
  const [oldQuestions, setOldQuestions] = useState<QuestionListItem[]>([]);
  const [loadingOld, setLoadingOld] = useState(false);
  const [loadingGen, setLoadingGen] = useState(false);

  const [question, setQuestion] = useState<Question | null>(null);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [grading, setGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isStarred, setIsStarred] = useState(false);

useEffect(() => {
  if (!skillId) {
    router.replace('/select');
    return;
  }

  (async () => {
    const { data: userData } = await supabase.auth.getUser();
    setUserId(userData.user?.id ?? null);
    const { data, error } = await supabase
      .from('topic_skills')
      .select('id, topic, skill_name')
      .eq('id', Number(skillId))
      .maybeSingle();
    if (error || !data) {
      setError(error?.message || 'Skill not found');
      return;
    }
    setSkillInfo(data as SkillInfo);
  })();

  (async () => {
    if (!question || !userId) {
      setIsStarred(false);
      return;
    }
    try {
      setIsStarred(await isNotebookItem(userId, 'question', question.id));
    } catch {
      setIsStarred(false);
    }
  })();
}, [skillId, router]);

  function resetAnswerState() {
    setQuestion(null);
    setStudentAnswer('');
    setSubmitted(false);
    setGrading(false);
    setGradeResult(null);
    setError('');
  }

  // Practice old question
  const openOldQuestions = useCallback(async () => {
    if (!skillInfo) return;
    const myReq = ++requestSeq.current;
    setMode('pick');
    setLoadingOld(true);
    setError('');
    const { data, error } = await supabase
      .from('generated_questions')
      .select('id, question_text, created_at')
      .eq('skill_id', skillInfo.id)
      .order('created_at', { ascending: false });

    if (myReq !== requestSeq.current) return;

    if (error) setError(error.message);
    else setOldQuestions((data ?? []) as QuestionListItem[]);
    setLoadingOld(false);
  }, [skillInfo]);

  async function pickQuestion(qid: number) {
    setError('');
    const { data, error } = await supabase
      .from('generated_questions')
      .select('id, question_text, answer_text, explanation, diagram')
      .eq('id', qid)
      .maybeSingle();

    if (error || !data) {
      setError(error?.message || 'Failed to load question');
      return;
    }
    resetAnswerState();
    setQuestion({
      id: data.id,
      question: data.question_text,
      answer: data.answer_text,
      explanation: data.explanation ?? '',
      diagram: data.diagram ?? null,
    });
    setMode('answer');
  }

  // Practice new question
  async function generateNew() {
    if (!skillInfo) return;
    const myReq = ++requestSeq.current;
    setLoadingGen(true);
    setError('');
    resetAnswerState();
    try {
      const res = await fetch('/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: skillInfo.topic, skill: skillInfo.skill_name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate question');
      if (myReq !== requestSeq.current) return;

      setQuestion({
        id: data.id,
        question: data.question,
        answer: data.answer,
        explanation: data.explanation || '',
        diagram: data.diagram ?? null,
      });
      setMode('answer');
    } catch (err) {
      if (myReq !== requestSeq.current) return;
      setError((err as Error).message);
    } finally {
      if (myReq === requestSeq.current) setLoadingGen(false);
    }
  }

  // Star question - Stored to Notebook
  async function toggleStar() {
    if (!question || !userId) return;
    try {
      if (isStarred) {
        await removeNotebookItem(userId, 'question', question.id);
        setIsStarred(false);
      } else {
        await addNotebookItem({
          userId,
          itemType: 'question',
          itemId: question.id,
          skillId: skillInfo?.id ?? null,
          title: `Question · ${skillInfo?.skill_name.replace(/_/g, ' ') ?? ''}`,
          preview: question.question.slice(0, 100),
        });
        setIsStarred(true);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }

  // Submit, AI marking
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question) return;
    setSubmitted(true);
    setGrading(true);
    setGradeResult(null);
    try {
      const res = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.question,
          model_answer: question.answer,
          explanation: question.explanation,
          student_answer: studentAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Grading failed');
      const result = {
        is_correct: data.is_correct as boolean | null,
        score: (data.score ?? 'N/A') as string,
        feedback: (data.feedback ?? '') as string,
        part_results: data.part_results,
      };
      setGradeResult(result);
      const scoreText = result.score ?? '';
      let scoreRatio: number | null = null;
      const m = scoreText.match(/^(\d+)\s*\/\s*(\d+)$/);
      if (m) {
        const c = Number(m[1]);
        const t = Number(m[2]);
        if (t > 0) scoreRatio = c / t;
      }

      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;

      if (user && question) {
        const { error: insertError } = await supabase.from('attempts').insert({
          user_id: user.id,
          question_id: question.id,
          skill_id: skillInfo?.id ?? null,
          student_answer: studentAnswer,
          is_correct: result.is_correct,
          score_text: result.score,
          score_ratio: scoreRatio,
          feedback: result.feedback,
          grade_raw: result,
        });
        if (insertError) {
          setError(`Failed to save attempt: ${insertError.message}`);
        }
      } else {
        setError('Attempt not saved: not logged in');
      }
    } catch (err) {
      setGradeResult({ is_correct: null, score: 'N/A', feedback: (err as Error).message });
    } finally {
      setGrading(false);
    }
  }

  return (
    <>
      <SiteHeader subtitle="Practice" />
      <main>
        <div className="card">
          {skillInfo && (
            <div className="quiz-header">
              <span>{skillInfo.topic.replace(/_/g, ' ')}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge">{skillInfo.skill_name.replace(/_/g, ' ')}</span>
                {mode === 'answer' && question && (
                  <button
                    type="button"
                    onClick={toggleStar}
                    title={isStarred ? 'Remove from notebook' : 'Add to notebook'}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '1.5rem',
                      lineHeight: 1,
                      cursor: 'pointer',
                      color: isStarred ? '#d4a017' : 'var(--color-text-light)',
                      padding: '0 0.25rem',
                    }}
                  >
                    {isStarred ? '★' : '☆'}
                  </button>
                )}
              </span>
            </div>
          )}

          {error && (
            <div className="feedback feedback-wrong" style={{ display: 'block' }}>
              <p>{error}</p>
            </div>
          )}
          {mode === 'choose' && (
            <>
              <h2 style={{ color: 'var(--color-primary)', marginBottom: '1.5rem' }}>
                Choose how to practise
              </h2>
              <div className="quiz-actions">
                <button className="btn" onClick={openOldQuestions}>
                  Practice Old Questions
                </button>
                <button className="btn" onClick={generateNew} disabled={loadingGen}>
                  {loadingGen ? 'Generating...' : 'Generate New Question'}
                </button>
              </div>
            </>
          )}

          {mode === 'pick' && (
            <>
              <h2 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>
                Pick a Question
              </h2>
              {loadingOld && (
                <p style={{ color: 'var(--color-text-light)' }}>Loading questions...</p>
              )}
              {!loadingOld && oldQuestions.length === 0 && (
                <p style={{ color: 'var(--color-text-light)' }}>
                  No previous questions for this skill. Generate a new one instead.
                </p>
              )}
              {oldQuestions.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {oldQuestions.map((q, i) => (
                    <button
                      key={q.id}
                      onClick={() => pickQuestion(q.id)}
                      className="topic-card"
                      style={{ textAlign: 'left', padding: '1rem', cursor: 'pointer' }}
                    >
                      <div style={{ fontWeight: 'bold', marginBottom: '0.4rem' }}>
                        Question {i + 1}
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                        {q.question_text.slice(0, 120)}…
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <div className="quiz-actions" style={{ marginTop: '1.5rem' }}>
                <button className="btn" onClick={() => setMode('choose')}>
                  ← Back
                </button>
              </div>
            </>
          )}

          {mode === 'answer' && question && (
            <>
              <h2 style={{ whiteSpace: 'pre-wrap', marginBottom: '1.5rem' }}>
                {question.question}
              </h2>

              {question.diagram && (
                <DiagramRenderer spec={question.diagram} />
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="answer">Your Answer</label>
                  <textarea
                    id="answer"
                    rows={6}
                    value={studentAnswer}
                    onChange={(e) => setStudentAnswer(e.target.value)}
                    disabled={submitted}
                    placeholder="Write your working and final answer here..."
                  />
                </div>

                {!submitted && (
                  <button className="btn" type="submit" disabled={!studentAnswer.trim()}>
                    Submit Answer
                  </button>
                )}
              </form>

              {submitted && (
                <>
                  {grading && (
                    <p style={{ marginTop: '1rem', color: 'var(--color-text-light)' }}>
                      Grading your answer...
                    </p>
                  )}

                  {gradeResult && (
                    <div
                      className={`feedback ${
                        gradeResult.is_correct === true
                          ? 'feedback-correct'
                          : gradeResult.is_correct === false
                          ? 'feedback-wrong'
                          : ''
                      }`}
                      style={{
                        display: 'block',
                        marginTop: '1rem',
                        ...(gradeResult.is_correct === null
                          ? {
                              background: 'var(--color-bg-card-alt)',
                              borderLeft: '4px solid var(--color-border-strong)',
                              color: 'var(--color-text)',
                            }
                          : {}),
                      }}
                    >
                      <p>
                        <strong>
                          {gradeResult.is_correct === true
                            ? 'Correct'
                            : gradeResult.is_correct === false
                            ? 'Incorrect'
                            : 'Could not determine'}
                          {gradeResult.score && gradeResult.score !== 'N/A'
                            ? ` (${gradeResult.score})`
                            : ''}
                        </strong>
                      </p>
                      <p style={{ whiteSpace: 'pre-wrap' }}>{gradeResult.feedback}</p>

                      {gradeResult.part_results && (
                        <ul style={{ marginTop: '0.5rem', paddingLeft: '1.2rem' }}>
                          {gradeResult.part_results.map((p) => (
                            <li key={p.part} style={{ color: p.correct ? 'var(--color-success-dark)' : 'var(--color-error-dark)' }}>
                              ({p.part}) {p.correct ? 'correct' : 'incorrect'} — student: {p.student} | model: {p.model}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  <div
                    className="feedback feedback-correct"
                    style={{ display: 'block', marginTop: '1.5rem' }}
                  >
                    <p><strong>Model Answer</strong></p>
                    <p style={{ whiteSpace: 'pre-wrap' }}>{question.answer}</p>
                  </div>

                  {question.explanation && (
                    <div
                      className="feedback feedback-correct"
                      style={{ display: 'block', marginTop: '1rem' }}
                    >
                      <p><strong>Explanation / Marking Notes</strong></p>
                      <p style={{ whiteSpace: 'pre-wrap' }}>{question.explanation}</p>
                    </div>
                  )}

                  <div className="quiz-actions" style={{ marginTop: '1.5rem' }}>
                    <button className="btn" onClick={() => setMode('choose')}>
                      Back to Choose
                    </button>
                    <Link href="/select" className="btn">Choose Another Skill</Link>
                  </div>
                </>
              )}

              {!submitted && (
                <div style={{ marginTop: '1.5rem' }}>
                  <button className="btn" onClick={() => setMode('choose')} type="button">
                    ← Back to Choose
                  </button>
                </div>
              )}
            </>
          )}

          <div style={{ marginTop: '2rem' }}>
            <Link href="/select" className="btn">← Back to Select</Link>
          </div>
        </div>
      </main>
    </>
  );
}