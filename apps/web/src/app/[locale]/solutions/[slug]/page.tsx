import { slugMetadata } from "@/lib/page-metadata";
import { SLUG_ROUTES } from "@/lib/site-routes";
import { Link } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

const keys: readonly string[] = SLUG_ROUTES.solutions;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return slugMetadata("solutions", "Solutions", (await params).slug, keys);
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const t = await getTranslations('Solutions');
  
  if (!keys.includes(slug)) {
    notFound();
  }

  // Detect language based on kyc.title containing Spanish keywords
  const isEs = t('kyc.title').toLowerCase().includes('personas') || t('kyc.title').toLowerCase().includes('verificar');
  const labels: Record<string, string> = {
    'kyc': isEs ? 'KYC: personas' : 'KYC: people',
    'kyb': isEs ? 'KYB: empresas' : 'KYB: businesses',
    'kya': isEs ? 'KYA: agentes de IA' : 'KYA: AI agents',
    'cross-l1': isEs ? 'Cross-L1 (planeado)' : 'Cross-L1 (planned)'
  };

  return (
    <div className="container solution-container">
      <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 className="section-title solution-title">{t(`${slug}.title`)}</h1>
        <p className="solution-subtitle">{t(`${slug}.subtitle`)}</p>
      </div>

      {/* Solutions Tabs Navigation */}
      <div className="solutions-nav-tabs">
        {keys.map((k) => (
          <Link
            key={k}
            href={`/solutions/${k}`}
            className={`solutions-nav-tab ${slug === k ? 'active' : ''}`}
          >
            {labels[k]}
          </Link>
        ))}
      </div>
      
      <div className="glass-card solution-card">
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.8, marginBottom: '1.5rem' }}>
          {t(`${slug}.p1`)}
        </p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.8 }}>
          {t(`${slug}.p2`)}
        </p>
        {slug === 'kya' && (
          <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', lineHeight: 1.6, marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
            {t('kya.standardNote')}
          </p>
        )}
      </div>

      <div className="solution-grid">
        <div className="glass-card" style={{ padding: '2rem', background: 'var(--bg-secondary)', borderTop: '4px solid var(--accent)' }}>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: 600 }}>{t(`${slug}.f1Title`)}</h3>
          <p style={{ color: 'var(--text-tertiary)', lineHeight: 1.6 }}>{t(`${slug}.f1Desc`)}</p>
        </div>
        <div className="glass-card" style={{ padding: '2rem', background: 'var(--bg-secondary)', borderTop: '4px solid var(--accent)' }}>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: 600 }}>{t(`${slug}.f2Title`)}</h3>
          <p style={{ color: 'var(--text-tertiary)', lineHeight: 1.6 }}>{t(`${slug}.f2Desc`)}</p>
        </div>
        <div className="glass-card" style={{ padding: '2rem', background: 'var(--bg-secondary)', borderTop: '4px solid var(--accent)' }}>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: 600 }}>{t(`${slug}.f3Title`)}</h3>
          <p style={{ color: 'var(--text-tertiary)', lineHeight: 1.6 }}>{t(`${slug}.f3Desc`)}</p>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        .solution-container { padding-top: 120px; padding-bottom: 6rem; min-height: 80vh; }
        .solution-title { font-size: 3rem; margin-bottom: 1rem; }
        .solution-subtitle { font-size: 1.25rem; color: var(--accent-light); font-weight: 500; }
        .solution-card { padding: 3rem; background: var(--bg-card); margin-bottom: 4rem; }
        .solution-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; }
        
        .solutions-nav-tabs {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 3.5rem;
          flex-wrap: wrap;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border);
          padding: 0.4rem;
          border-radius: var(--radius-lg);
          max-width: 720px;
          margin-left: auto;
          margin-right: auto;
        }
        .solutions-nav-tab {
          padding: 0.6rem 1.2rem;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: all 0.2s ease;
          border: 1px solid transparent;
        }
        .solutions-nav-tab:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.05);
        }
        .solutions-nav-tab.active {
          color: #fff;
          background: var(--accent);
          border-color: rgba(255, 255, 255, 0.1);
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.25);
        }

        @media (max-width: 768px) {
          .solution-container { padding-top: 100px; padding-bottom: 4rem; }
          .solution-title { font-size: 2.25rem; }
          .solution-subtitle { font-size: 1.1rem; }
          .solution-card { padding: 1.5rem; margin-bottom: 2rem; }
          .solutions-nav-tabs { gap: 0.25rem; margin-bottom: 2rem; }
          .solutions-nav-tab { padding: 0.5rem 0.85rem; font-size: 0.8rem; }
        }
        @media (max-width: 480px) {
          .solution-container { padding-top: 80px; }
          .solution-title { font-size: 1.75rem; }
        }
      ` }} />
    </div>
  );
}
