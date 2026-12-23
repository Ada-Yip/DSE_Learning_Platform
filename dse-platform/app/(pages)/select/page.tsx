import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import { supabase } from '@/lib/supabase';

type SkillRow = {
  id: number;
  topic: string;
  skill_name: string;
};

export default async function SelectPage() {
  const { data, error } = await supabase
    .from('topic_skills')
    .select('id, topic, skill_name')
    .order('topic', { ascending: true })
    .order('skill_name', { ascending: true });

  if (error) {
    return (
      <>
        <SiteHeader subtitle="Select Topic & Skill" />
        <main>
          <div className="card">
            <p style={{ color: 'var(--color-error)' }}>Failed to load skills: {error.message}</p>
            <Link href="/home" className="btn">← Back</Link>
          </div>
        </main>
      </>
    );
  }

  const skills = (data ?? []) as SkillRow[];
  const grouped = skills.reduce<Record<string, SkillRow[]>>((acc, s) => {
    (acc[s.topic] ||= []).push(s);
    return acc;
  }, {});

  return (
    <>
      <SiteHeader subtitle="Select Topic & Skill" />
      <main>
        <div className="card">
          <h2 style={{ color: 'var(--color-primary)', marginBottom: '1.5rem' }}>
            Available Skills
          </h2>

          {Object.keys(grouped).length === 0 && (
            <p style={{ color: 'var(--color-text-light)' }}>
              No skills found. Run your seed SQL first.
            </p>
          )}

          {Object.entries(grouped).map(([topic, list]) => (
            <div key={topic} style={{ marginBottom: '2rem' }}>
              <h3 style={{ color: 'var(--color-primary-dark)', marginBottom: '0.8rem' }}>
                {topic.replace(/_/g, ' ')}
              </h3>
              <div className="topics-grid">
                {list.map((s) => (
                  <Link
                    key={s.id}
                    href={`/practice?skill_id=${s.id}`}
                    className="topic-card"
                  >
                    <h3 style={{ fontSize: '1.1rem' }}>
                      {s.skill_name.replace(/_/g, ' ')}
                    </h3>
                  </Link>
                ))}
              </div>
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