import { pageMetadata } from "@/lib/page-metadata";
import { TierCard } from "@/components/TierCard";
import { useTranslations } from "next-intl";

export const generateMetadata = () => pageMetadata("/tiers", "tiers");

export default function TiersPage() {
  const t = useTranslations('Tiers');

  return (
    <div className="container tiers-container">
      <div className="tiers-header">
        <h1 className="section-title tiers-title">{t('title')}</h1>
        <p className="section-subtitle tiers-subtitle">{t('subtitle')}</p>
      </div>

      {/* Tiers 1-3 are a ladder for people (a higher level also meets the lower ones);
          4 (business) and 5 (agent) are separate categories, not higher levels. */}
      <section className="tiers-group" aria-labelledby="tiers-people">
        <div className="tiers-group__head">
          <h2 id="tiers-people" className="tiers-group__title">{t('groupPeople')}</h2>
          <p className="tiers-group__desc">{t('groupPeopleDesc')}</p>
        </div>
        <ol className="tiers-ladder">
          <li className="tiers-step tiers-step--1"><TierCard tier={1} name={t('tier1Name')} description={t('tier1Desc')} features={t.raw('tier1Features') as string[]} ctaLabel={t('ctaLabel')} levelName="basic-kyc" /></li>
          <li className="tiers-step tiers-step--2"><TierCard tier={2} name={t('tier2Name')} description={t('tier2Desc')} features={t.raw('tier2Features') as string[]} ctaLabel={t('ctaLabel')} levelName="standard-kyc" /></li>
          <li className="tiers-step tiers-step--3"><TierCard tier={3} name={t('tier3Name')} description={t('tier3Desc')} features={t.raw('tier3Features') as string[]} ctaLabel={t('ctaLabel')} levelName="enhanced-kyc" /></li>
        </ol>
      </section>

      <section className="tiers-group" aria-labelledby="tiers-other">
        <div className="tiers-group__head">
          <h2 id="tiers-other" className="tiers-group__title">{t('groupOther')}</h2>
          <p className="tiers-group__desc">{t('groupOtherDesc')}</p>
        </div>
        <div className="tiers-cats">
          <TierCard tier={4} name={t('tier4Name')} description={t('tier4Desc')} features={t.raw('tier4Features') as string[]} ctaLabel={t('ctaLabel')} levelName="business-kyb" />
          <TierCard tier={5} name={t('tier5Name')} description={t('tier5Desc')} features={t.raw('tier5Features') as string[]} ctaLabel={t('ctaLabel')} levelName="agent-kya" />
        </div>
      </section>

      {/* ── How tiers compare ── */}
      <div className="glass-card" style={{ padding: '2rem', margin: '0 0 2.5rem 0' }}>
        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>{t('ruleTitle')}</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '0.75rem' }}>{t('ruleDesc')}</p>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', lineHeight: 1.6 }}>{t('ruleGateNote')}</p>
      </div>

      {/* ── Mainnet Info Section ── */}
      <div className="mainnet-info glass-card">
        <div className="mainnet-info__header">
          <span className="badge badge-accent">Mainnet C-Chain</span>
          <h2 className="mainnet-info__title">{t('mainnetTitle')}</h2>
          <p className="mainnet-info__subtitle">{t('mainnetSubtitle')}</p>
        </div>

        <div className="mainnet-info__grid">
          <div className="mainnet-info__card">
            <h4>{t('mainnetStatus')}</h4>
            <p>{t('mainnetStatusDesc')}</p>
          </div>
          <div className="mainnet-info__card">
            <h4>{t('mainnetFee')}</h4>
            <p>{t('mainnetFeeDesc')}</p>
          </div>
        </div>

        <div className="mainnet-info__contracts">
          <h4>{t('mainnetContracts')}</h4>
          <div className="mainnet-info__contracts-list">
            <div className="mainnet-info__contract-item">
              <span className="contract-label">{t('mainnetStore')}:</span>
              <a 
                href="https://snowtrace.io/address/0xe796e3dF685Fd9C813948aC6f993597a198B9596" 
                target="_blank" 
                rel="noopener noreferrer"
                className="contract-address"
              >
                0xe796e3dF685Fd9C813948aC6f993597a198B9596 ↗
              </a>
            </div>
            <div className="mainnet-info__contract-item">
              <span className="contract-label">{t('mainnetGate')}:</span>
              <a 
                href="https://snowtrace.io/address/0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601" 
                target="_blank" 
                rel="noopener noreferrer"
                className="contract-address"
              >
                0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601 ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .tiers-container { padding-top: 2rem; padding-bottom: 5rem; }
        .tiers-header { text-align: center; margin-bottom: 4rem; margin-top: 1.5rem; }
        .tiers-title { margin-bottom: 1rem; }
        .tiers-subtitle { margin: 0 auto; max-width: 600px; }
        .tiers-group { margin-bottom: 3.5rem; }
        .tiers-group__head { margin-bottom: 1.5rem; max-width: 62ch; }
        .tiers-group__title { font-size: 1.35rem; font-weight: 800; letter-spacing: var(--tracking-title); color: var(--text-primary); margin: 0 0 0.4rem; }
        .tiers-group__desc { color: var(--text-secondary); margin: 0; line-height: 1.6; }
        /* the people ladder: each level sits one step higher than the one before */
        .tiers-ladder { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.5rem; align-items: start; position: relative; }
        .tiers-step { display: flex; }
        .tiers-step > * { width: 100%; }
        .tiers-step--1 { margin-top: 3rem; }
        .tiers-step--2 { margin-top: 1.5rem; }
        .tiers-ladder::after { content: ""; position: absolute; left: 8%; right: 8%; bottom: -14px; height: 3px; border-radius: 3px;
          background: linear-gradient(90deg, var(--border-hover), var(--accent)); opacity: 0.7; }
        .tiers-cats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; }
        
        .mainnet-info { margin-top: 4rem; padding: 2.5rem; border-color: var(--border-accent); }
        .mainnet-info__header { margin-bottom: 2rem; }
        .mainnet-info__title { font-size: 1.8rem; font-weight: 800; margin-top: 0.5rem; margin-bottom: 0.5rem; }
        .mainnet-info__subtitle { color: var(--text-secondary); font-size: 1rem; }
        .mainnet-info__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2.5rem; }
        .mainnet-info__card h4 { font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-primary); }
        .mainnet-info__card p { color: var(--text-secondary); font-size: 0.92rem; line-height: 1.6; }
        .mainnet-info__contracts h4 { font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem; color: var(--text-primary); }
        .mainnet-info__contracts-list { display: flex; flex-direction: column; gap: 0.75rem; }
        .mainnet-info__contract-item { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; background: var(--bg-secondary); padding: 0.75rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--border); }
        .contract-label { font-size: 0.88rem; font-weight: 600; color: var(--text-secondary); }
        .contract-address { font-family: monospace; font-size: 0.88rem; color: var(--accent-light); text-decoration: none; word-break: break-all; }
        .contract-address:hover { color: var(--accent-light); }

        @media (max-width: 768px) {
          .tiers-container { padding-top: 1rem; padding-bottom: 3rem; }
          .tiers-header { margin-bottom: 2.5rem; }
          
          .mainnet-info { padding: 1.5rem; margin-top: 3rem; }
          .tiers-ladder, .tiers-cats { grid-template-columns: 1fr; }
          .tiers-step--1, .tiers-step--2 { margin-top: 0; }
          .tiers-ladder::after { display: none; }
          .mainnet-info__grid { grid-template-columns: 1fr; gap: 1.25rem; }
          .mainnet-info__title { font-size: 1.5rem; }
          .mainnet-info__contract-item { gap: 0.5rem; }
        }
      ` }} />
    </div>
  );
}
