import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';

export default function LandingPage() {
  return (
    <>
      <SiteHeader subtitle="AI-Powered Personalized Learning for HKDSE" />
      <main>
        <section className="hero">
          <h2>Conquer Your Weaknesses</h2>
          <p>
            Skill-level diagnosis, HKDSE-aligned AI practice, and a personalized
            revision path — starting with Mathematics.
          </p>
          <Link href="/login" className="btn">Login / Register</Link>
        </section>

        <div className="features-grid">
          <div className="feature-item">
            <h3>Skill-Level Diagnosis</h3>
            <p>Break each topic into skills and track exactly where you stand.</p>
          </div>
          <div className="feature-item">
            <h3>HKDSE-Aligned Questions</h3>
            <p>AI-generated questions grounded in past-paper patterns and marking schemes.</p>
          </div>
          <div className="feature-item">
            <h3>Personalized Revision</h3>
            <p>Focus your time on the skills that actually need work.</p>
          </div>
        </div>
      </main>
    </>
  );
}