import { slugMetadata } from "@/lib/page-metadata";
import { SLUG_ROUTES } from "@/lib/site-routes";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

const keys: readonly string[] = SLUG_ROUTES.legal;

/** Date of the last text change of each page. The terms promise it: change it with the text. */
const UPDATED: Record<string, string> = {
  privacy: "2026-12-05",
  terms: "2026-11-28",
  regulatory: "2026-11-28",
  audit: "2026-12-24",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return slugMetadata("legal", "Legal", (await params).slug, keys);
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const t = await getTranslations('Legal');
  
  if (!keys.includes(slug)) {
    notFound();
  }

  return (
    <div className="container" style={{ paddingTop: '120px', paddingBottom: '6rem', minHeight: '80vh' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', marginBottom: '4rem' }}>
        <h1 className="section-title" style={{ fontSize: '3rem', marginBottom: '1rem' }}>{t(`${slug}.title`)}</h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--accent-light)', fontWeight: 500 }}>{t(`${slug}.subtitle`)}</p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', marginTop: '0.75rem' }}>{t('updated', { date: new Date(UPDATED[slug]) })}</p>
      </div>
      
      <div className="glass-card" style={{ padding: '3rem', background: 'var(--bg-card)', marginBottom: '4rem' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.8, marginBottom: '1.5rem' }}>
          {t(`${slug}.p1`)}
        </p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.8 }}>
          {t(`${slug}.p2`)}
        </p>
        {t.has(`${slug}.p3`) && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.8, marginTop: '1.5rem' }}>
            {t(`${slug}.p3`)}
          </p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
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
    </div>
  );
}
