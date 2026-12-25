import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { HeroScanner } from "@/components/HeroScanner";
import { CountUp } from "@/components/CountUp";
import { CopyAddress } from "@/components/CopyAddress";

// The Fuji attestation counter is no longer shown here: every attestation on Fuji is demo data,
// so a "verified credentials" number would overstate real usage. It comes back once there are
// real third-party attestations.

const BUILDER_LINKS = [
  { key: "Sdk", href: "/developers", external: false },
  { key: "Cli", href: "https://www.npmjs.com/package/@kumply/cli", external: true },
  { key: "Mcp", href: "https://registry.modelcontextprotocol.io/?q=io.github.kumplyprotocol%2Fkumply", external: true },
  // The blog post explains linking without a wallet; the dashboard card only shows when a
  // verified wallet is connected on Fuji.
  { key: "Link", href: "/blog/identity-linking-live-on-fuji", external: false },
  { key: "Erc8004", href: "https://www.npmjs.com/package/@kumply/sdk", external: true },
  { key: "Kit", href: "/hackathon", external: false },
] as const;

export default async function Home() {
  const t = await getTranslations('Hero');
  const h = await getTranslations('Home');
  const tt = await getTranslations('Tiers');

  return (
    <div>
      {/* ── Hero ──
          One network notice, inside the badge (the separate banner is gone). On phones the order is
          badge, title, description, buttons, then the scanner, so the title and the main button fit
          in the first screen. */}
      <section id="hero" aria-labelledby="hero-heading" className="container hero">
        <div className="hero__text">
          <p className="hero__badge">
            <span className="hero__badge-item"><span className="hero__dot hero__dot--main" aria-hidden="true" />{t('badge')}</span>
            <span className="hero__badge-item"><span className="hero__dot hero__dot--test" aria-hidden="true" />{t('badgeFuji')}</span>
          </p>
          <h1 id="hero-heading" className="hero__title">
            {t('title1')}<br />
            <span className="hero__title-accent">{t('title2')}</span>
          </h1>
          <p className="hero__desc">{t('description')}</p>
          <div className="hero__actions">
            <Link href="/verify" className="btn btn-primary hero__btn">{t('btnPrimary')}</Link>
            <a href="#how-it-works" className="btn btn-secondary hero__btn">{t('btnSecondary')}</a>
          </div>
        </div>
        <div className="hero__visual">
          <HeroScanner
            labels={{
              person: t('scanPerson'),
              business: t('scanBusiness'),
              agent: t('scanAgent'),
              agentSubject: t('scanAgentSubject'),
              illustrative: t('scanIllustrative'),
              aria: t('scanAria'),
            }}
          />
        </div>
      </section>

      {/* ── Stats ── equal cards, numbers on one baseline, short count when they first scroll in */}
      <section id="stats" aria-label="Key metrics" className="stats-band">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value"><CountUp to={5} /></div>
              <div className="stat-label">{h('statsTiers')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-value"><CountUp to={2} /></div>
              <div className="stat-label">{h('statsContracts')}</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">&lt;1 s</div>
              <div className="stat-label">{h('statsFinality')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Contracts ── */}
      <section id="contracts" aria-labelledby="contracts-title" className="container section">
        <div className="section-head" data-reveal>
          <h2 id="contracts-title" className="section-title">{h('contractsSectionTitle')}</h2>
          <p className="section-subtitle">{h('contractsSectionSubtitle')}</p>
        </div>
        <div className="nets" data-reveal>
          {[
            {
              testnet: false,
              label: h('contractsMainnet'),
              badge: 'chainId 43114',
              note: h('contractsBeta'),
              base: 'https://snowtrace.io/address',
              store: '0xe796e3dF685Fd9C813948aC6f993597a198B9596',
              gate: '0xDe9b45193Dc99ae02C1b1f61E63574C06F7A1601',
            },
            {
              testnet: true,
              label: h('contractsFuji'),
              badge: 'chainId 43113',
              note: h('contractsFujiNote'),
              // Amber, not red: red reads as "down", and Fuji is a working testnet.
              base: 'https://testnet.snowtrace.io/address',
              store: '0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD',
              gate: '0xcFDdeA5482baE9A6733B58F6a39FC36BCe6164cF',
            },
          ].map((net) => (
            <div key={net.label} className="k-card net">
              <div className="net__head">
                <span className={`net__dot ${net.testnet ? 'net__dot--test' : ''}`} aria-hidden="true" />
                <h3 className="net__name">{net.label}</h3>
                {net.testnet && <span className="badge badge-warning net__badge">{h('contractsTestnet')}</span>}
                <span className="badge badge-success net__badge net__badge--end">✓ {h('contractsVerified')}</span>
              </div>
              <p className="net__meta"><span className="mono">{net.badge}</span> · {net.note}</p>
              <ul className="net__list">
                {[
                  { name: 'AttestationStore', addr: net.store },
                  { name: 'ComplianceGate', addr: net.gate },
                  ...(net.testnet ? [{ name: 'PqKeyRegistry', addr: '0x2Ba6cd94F66889E1467209E8e88Ef4FCa24e1c87' }] : []),
                ].map((c) => (
                  <li key={c.name} className="net__row">
                    <div className="net__row-head">
                      <span className="net__contract">{c.name}</span>
                      <a href={`${net.base}/${c.addr}`} target="_blank" rel="noopener noreferrer" className="net__link">{h('contractsViewSnowtrace')}</a>
                    </div>
                    <CopyAddress address={c.addr} copyLabel={h('contractsCopy')} copiedLabel={h('contractsCopied')} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── three steps joined by a line (horizontal on desktop, vertical on phones);
          each step number lights up as the row scrolls in. Line icons, no red glow. */}
      <section id="how-it-works" aria-labelledby="how-title" className="container section">
        <div className="section-head" data-reveal>
          <h2 id="how-title" className="section-title">{h('howItWorksTitle')}</h2>
          <p className="section-subtitle">{h('howItWorksSubtitle')}</p>
        </div>

        <ol className="steps" data-reveal>
          <li className="step">
            <div className="step__icon ink" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /><path d="M21 12h-7M17 9l3 3-3 3" /></svg>
            </div>
            <span className="step__num">1</span>
            <h3 className="step__title">{h('step1Title')}</h3>
            <p className="step__desc">{h('step1Desc')}</p>
          </li>
          <li className="step">
            <div className="step__icon ink" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            </div>
            <span className="step__num">2</span>
            <h3 className="step__title">{h('step2Title')}</h3>
            <div className="step__tags">
              <span className="badge badge-neutral">{h('step2KYC')}</span>
              <span className="badge badge-neutral">{h('step2KYB')}</span>
              <span className="badge badge-neutral">{h('step2KYA')}</span>
            </div>
            <p className="step__desc">{h('step2Desc')}</p>
          </li>
          <li className="step">
            <div className="step__icon ink" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M9 12l2 2 4-4" /></svg>
            </div>
            <span className="step__num">3</span>
            <h3 className="step__title">{h('step3Title')}</h3>
            <p className="step__desc">{h('step3Desc')}</p>
          </li>
        </ol>
      </section>


      {/* ── Verification levels ── people climb 1 to 3; business (4) and agent (5) are their own
          categories, drawn apart from the ladder so nobody reads them as "higher" levels. Words are
          the ones /tiers uses. */}
      <section id="levels" aria-labelledby="levels-title" className="container section">
        <div className="section-head" data-reveal>
          <h2 id="levels-title" className="section-title">{tt('title')}</h2>
          <p className="section-subtitle">{tt('subtitle')}</p>
        </div>
        <div className="levels" data-reveal>
          <ol className="ladder" aria-label={h('levelsPeople')}>
            {[1, 2, 3].map((n) => (
              <li key={n} className={`ladder__step ladder__step--${n}`}>
                <span className="ladder__num">{n}</span>
                <div>
                  <h3 className="ladder__name">{tt(`tier${n}Name`)}</h3>
                  <p className="ladder__desc">{tt(`tier${n}Desc`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="cats">
            <p className="cats__label">{h('levelsCategories')}</p>
            {[4, 5].map((n) => (
              <div key={n} className="k-card cat">
                <span className="ladder__num ladder__num--cat">{n}</span>
                <div>
                  <h3 className="ladder__name">{tt(`tier${n}Name`)} <span className="cat__code">{n === 4 ? 'KYB' : 'KYA'}</span></h3>
                  <p className="ladder__desc">{tt(`tier${n}Desc`)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="levels__onchain" data-reveal>{h('levelsOnchain')} <Link href="/tiers" className="levels__more">{h('ctaBtnSecondary')} →</Link></p>
      </section>
      {/* ── For builders and agents ── */}
      <section id="builders" aria-labelledby="builders-title" className="container section">
        <div className="section-head" data-reveal>
          <h2 id="builders-title" className="section-title">{h('buildersTitle')}</h2>
          <p className="section-subtitle">{h('buildersSubtitle')}</p>
        </div>
        <div className="builders-grid" data-reveal>
          {BUILDER_LINKS.map((b) => {
            const body = (
              <>
                <h3 className="builder-card__title">{h(`builders${b.key}Title`)}</h3>
                <p className="builder-card__desc">{h(`builders${b.key}Desc`)}</p>
                <svg className="builder-card__arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </>
            );
            return b.external ? (
              <a key={b.key} href={b.href} target="_blank" rel="noopener noreferrer" className="k-card builder-card">{body}</a>
            ) : (
              <Link key={b.key} href={b.href} className="k-card builder-card">{body}</Link>
            );
          })}
        </div>
      </section>

      <section id="partners" aria-labelledby="partners-title" className="partners-band">
        <div className="container section">
          <div className="section-head" data-reveal>
            <h2 id="partners-title" className="section-title">{h('partnersTitle')}</h2>
            <p className="section-subtitle">{h('partnersSubtitle')}</p>
          </div>

          {/* Neutral line icons, not third-party logos. Status badges use the palette:
              green = live, gray = a role or something planned. */}
          <div className="partners-grid" data-reveal>
            <div className="k-card partner-card">
              <div className="partner-card__icon ink" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4 3 20h18L12 4z" /><path d="m8.5 13.5 3.5 6" /></svg>
              </div>
              <h3>{h('partner1Name')}</h3>
              <p>{h('partner1Desc')}</p>
              <span className="badge badge-neutral">{h('partner1Badge')}</span>
            </div>
            <div className="k-card partner-card">
              <div className="partner-card__icon ink" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M6 16c.6-1.5 1.7-2 3-2s2.4.5 3 2M14 10h4M14 13h3" /></svg>
              </div>
              <h3>{h('partner2Name')}</h3>
              <p>{h('partner2Desc')}</p>
              <span className="badge badge-neutral">{h('partner2Badge')}</span>
            </div>
            <div className="k-card partner-card">
              <div className="partner-card__icon ink" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>
              </div>
              <h3>{h('partner3Name')}</h3>
              <p>{h('partner3Desc')}</p>
              <span className="badge badge-neutral">{h('partner3Badge')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why Avalanche ── */}
      <section id="why-avalanche" aria-labelledby="why-avax-title" className="container section">
        <div className="section-head" data-reveal>
          <h2 id="why-avax-title" className="section-title">{h('whyAvaxTitle')}</h2>
          <p className="section-subtitle">{h('whyAvaxSubtitle')}</p>
        </div>

        <div className="why-avax-grid" data-reveal>
          {[
            { k: 1, icon: <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /> },
            { k: 2, icon: <path d="m10 20 4-16m4 4 4 4-4 4M6 16l-4-4 4-4" /> },
            { k: 3, icon: <><circle cx="12" cy="12" r="9" /><path d="M14.5 9.5c-.4-.9-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.1 0-2.1-.6-2.5-1.5M12 6.5V8m0 8v1.5" /></> },
            { k: 4, icon: <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3" /> },
          ].map(({ k, icon }) => (
            <div key={k} className="k-card why">
              <div className="why__icon ink" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
              </div>
              <div>
                <h3 className="why__title">{h(`whyF${k}Title`)}</h3>
                <p className="why__desc">{h(`whyF${k}Desc`)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA ── full-width navy band in both themes, one red button, the logo's diamond large and faint */}
      <section id="cta" aria-labelledby="cta-title" className="cta-band">
        <div className="container cta-band__inner" data-reveal>
          <div className="cta-band__text">
            <h2 id="cta-title" className="cta-band__title">{h('ctaTitle')}</h2>
            <p className="cta-band__sub">{h('ctaSubtitle')}</p>
            <div className="cta-band__actions">
              <Link href="/verify" className="btn btn-primary cta-band__btn">{h('ctaBtn')}</Link>
              <Link href="/tiers" className="btn cta-band__ghost">{h('ctaBtnSecondary')}</Link>
            </div>
          </div>
          <svg className="cta-band__mark" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,4 96,50 50,96 4,50" /></svg>
        </div>
      </section>

      <style dangerouslySetInnerHTML={{ __html: `
        /* Hero */
        .hero { display: grid; grid-template-columns: 7fr 5fr; gap: clamp(2rem, 4vw, 4rem); align-items: center;
          padding-top: clamp(1.5rem, 4vw, 4rem); padding-bottom: clamp(3rem, 6vw, 6rem); }
        .hero__badge { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.35rem 1rem; margin: 0 0 1.25rem;
          padding: 0.4rem 0.9rem; border-radius: 999px; background: var(--bg-card); border: 1px solid var(--border);
          font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); }
        .hero__badge-item { display: inline-flex; align-items: center; gap: 0.45rem; }
        .hero__dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .hero__dot--main { background: var(--text-secondary); }
        .hero__dot--test { background: var(--warning); }
        .hero__title { font-size: var(--fs-h1); font-weight: 800; letter-spacing: var(--tracking-title); line-height: 1.05;
          color: var(--text-primary); margin: 0 0 1.25rem; }
        .hero__title-accent { color: var(--text-tertiary); } /* red is kept for the confirm */
        .hero__desc { font-size: clamp(1rem, 0.95rem + 0.3vw, 1.15rem); line-height: 1.65; color: var(--text-secondary);
          max-width: 52ch; margin: 0 0 2rem; }
        .hero__actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .hero__btn { padding: 0.85rem 1.6rem; font-size: 1rem; }
        .hero__visual { width: 100%; max-width: 460px; justify-self: center; }
        @media (max-width: 1279px) {
          .hero { grid-template-columns: 3fr 2fr; }
        }
        @media (max-width: 899px) {
          .hero { grid-template-columns: 1fr; }
          .hero__visual { max-width: 340px; }
        }
        @media (max-width: 560px) {
          .hero { padding-top: 1rem; gap: 2rem; }
          .hero__badge { font-size: 0.75rem; padding: 0.35rem 0.75rem; margin-bottom: 0.9rem; border-radius: 14px; }
          .hero__title { margin-bottom: 0.9rem; }
          .hero__desc { margin-bottom: 1.25rem; }
          .hero__actions { flex-direction: column; }
          .hero__btn { width: 100%; padding: 0.8rem 1.2rem; }
        }

        /* Home tokens: surface for cards, and the ink used where the site does not mean "confirm" */
        :root { --k-surface: rgba(255, 255, 255, 0.035); --k-ink: #f1f5f9; --k-on-ink: #000; }
        [data-theme="light"] { --k-surface: #ffffff; --k-ink: var(--navy); --k-on-ink: #fff; }

        /* Shared section header */
        .section-head { text-align: center; margin: 0 auto 3rem; max-width: 760px; }
        .section-head .section-subtitle { margin: 0 auto; }
        .ink { color: var(--text-primary); }
        [data-theme="light"] .ink { color: var(--navy); }

        /* Stats */
        .stats-band { padding: 0 0 1rem; }
        .stats-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
        .stats-band .stat-card { display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; gap: 0.75rem;
          min-height: 132px; padding: 1.5rem; border-radius: 16px; border: 1px solid var(--border); background: var(--k-surface); text-align: left; }
        .stats-band .stat-value { font-size: clamp(1.9rem, 1.2rem + 3vw, 2.75rem); line-height: 1; margin: 0; color: var(--text-primary);
          -webkit-text-fill-color: currentColor; background: none; font-variant-numeric: tabular-nums; letter-spacing: var(--tracking-title); }
        .stats-band .stat-label { font-size: 0.78rem; margin: 0; }
        @media (max-width: 560px) {
          .stats-grid { gap: 0.5rem; }
          .stats-band .stat-card { padding: 1rem 0.85rem; min-height: 104px; }
          .stats-band .stat-label { font-size: 0.68rem; letter-spacing: 0.02em; }
        }

        /* Cards: one solid surface, no glass. Hover moves (transform), never grows a shadow. */
        .k-card { --k-pad: 1.5rem; background: var(--k-surface); border: 1px solid var(--border); border-radius: 16px; padding: var(--k-pad);
          transition: transform var(--dur-hover) var(--ease); }
        a.k-card:hover { transform: translateY(-2px); border-color: var(--border-hover); text-decoration: none; }
        .mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }

        /* Contracts */
        .nets { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 1.25rem; max-width: 960px; margin: 0 auto; }
        .net__head { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.35rem; }
        .net__dot { width: 9px; height: 9px; border-radius: 50%; background: var(--text-secondary); flex-shrink: 0; }
        .net__dot--test { background: var(--warning); }
        .net__name { font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0; }
        .net__badge { font-size: 0.68rem; }
        .net__badge--end { margin-left: auto; }
        .net__meta { font-size: 0.75rem; color: var(--text-tertiary); margin: 0 0 1rem; }
        .net__list { list-style: none; margin: 0; padding: 0; }
        .net__row { padding: 0.8rem 0; border-top: 1px solid var(--border); }
        .net__row-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem; }
        .net__contract { font-size: 0.72rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .net__link { font-size: 0.75rem; font-weight: 600; color: var(--text-primary); flex-shrink: 0; }
        .net__link:hover { color: var(--text-primary); }

        /* Builders */
        .builders-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
        @media (max-width: 900px) { .builders-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .builders-grid { grid-template-columns: 1fr; } }
        .builder-card { text-decoration: none; display: flex; flex-direction: column; gap: 0.5rem; }
        .builder-card__title { font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0; }
        .builder-card__desc { font-size: 0.88rem; color: var(--text-secondary); line-height: 1.6; margin: 0; }
        .builder-card__arrow { margin-top: auto; color: var(--text-tertiary); transition: transform var(--dur-hover) var(--ease), color var(--dur-hover) var(--ease); }
        .builder-card:hover .builder-card__arrow { transform: translateX(3px); color: var(--accent-light); }

        /* How it works */
        .steps { list-style: none; margin: 0; padding: 0; position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2rem; }
        .steps::before { content: ""; position: absolute; top: 28px; left: 16.66%; right: 16.66%; height: 2px; background: var(--text-tertiary); opacity: 0.45;
          transform-origin: left center; transition: transform 900ms var(--ease) 150ms; }
        .reveal-on .steps:not(.is-in)::before { transform: scaleX(0); }
        .step { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; }
        .step__icon { width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          background: var(--bg-primary); border: 2px solid var(--border-hover); margin-bottom: 1rem; position: relative; }
        .step__num { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 50%;
          font-size: 0.78rem; font-weight: 800; margin-bottom: 0.75rem; color: var(--k-on-ink); background: var(--k-ink);
          transition: background-color var(--dur-reveal) var(--ease), color var(--dur-reveal) var(--ease); }
        .reveal-on .steps:not(.is-in) .step__num { background: var(--bg-card); color: var(--text-tertiary); }
        .steps .step:nth-child(2) .step__num { transition-delay: 200ms; }
        .steps .step:nth-child(3) .step__num { transition-delay: 400ms; }
        .step__title { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); margin: 0 0 0.6rem; }
        .step__desc { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6; margin: 0; max-width: 34ch; }
        .step__tags { display: flex; gap: 0.4rem; justify-content: center; flex-wrap: wrap; margin-bottom: 0.75rem; }
        /* Levels: a ladder for people, two separate categories */
        .levels { display: grid; grid-template-columns: 3fr 2fr; gap: 2rem; align-items: end; }
        .ladder { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.75rem; align-items: end; }
        .ladder__step { display: flex; flex-direction: column; gap: 0.75rem; padding: 1.25rem; border-radius: 16px; border: 1px solid var(--border);
          background: var(--k-surface); position: relative; }
        .ladder__step--1 { min-height: 220px; }
        .ladder__step--2 { min-height: 270px; }
        .ladder__step--3 { min-height: 320px; }
        .ladder__step::after { content: ""; position: absolute; left: 1.25rem; right: 1.25rem; top: 0; height: 3px; border-radius: 0 0 3px 3px; background: var(--k-ink); opacity: 0.25; }
        .ladder__step--2::after { opacity: 0.55; }
        .ladder__step--3::after { opacity: 0.9; }
        .ladder__num { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 8px; flex-shrink: 0;
          font-size: 0.85rem; font-weight: 800; color: var(--k-on-ink); background: var(--k-ink); font-variant-numeric: tabular-nums; }
        .ladder__num--cat { background: transparent; color: var(--text-primary); box-shadow: inset 0 0 0 1.5px var(--text-tertiary); }
        .ladder__name { font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin: 0 0 0.35rem; }
        .ladder__desc { font-size: 0.86rem; line-height: 1.55; color: var(--text-secondary); margin: 0; }
        .cats { display: flex; flex-direction: column; gap: 0.75rem; padding-left: 2rem; border-left: 1px dashed var(--border-hover); }
        .cats__label { margin: 0; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-tertiary); }
        .cat { display: flex; gap: 0.9rem; align-items: flex-start; }
        .cat__code { font-family: var(--font-mono); font-size: 0.72rem; font-weight: 600; color: var(--text-tertiary); margin-left: 0.25rem; }
        .levels__onchain { max-width: 62ch; margin: 2rem auto 0; text-align: center; font-size: 0.9rem; line-height: 1.6; color: var(--text-secondary); }
        .levels__more { font-weight: 600; color: var(--text-primary); white-space: nowrap; }
        @media (max-width: 960px) {
          .levels { grid-template-columns: 1fr; }
          .cats { padding-left: 0; border-left: 0; padding-top: 1.5rem; border-top: 1px dashed var(--border-hover); }
        }
        @media (max-width: 640px) {
          .ladder { grid-template-columns: 1fr; }
          .ladder__step { min-height: 0 !important; flex-direction: row; align-items: flex-start; }
          .ladder__step::after { top: 1.25rem; bottom: 1.25rem; left: 0; right: auto; width: 3px; height: auto; border-radius: 0 3px 3px 0; }
        }

        .badge-kya { background: color-mix(in srgb, var(--kya) 10%, transparent); color: var(--kya); border: 1px solid color-mix(in srgb, var(--kya) 25%, transparent); }
        @media (max-width: 768px) {
          .steps { grid-template-columns: 1fr; gap: 2rem; }
          .steps::before { top: 0; bottom: 0; left: 27px; right: auto; width: 2px; height: auto; transform-origin: center top; }
          .reveal-on .steps:not(.is-in)::before { transform: scaleY(0); }
          .step { display: grid; grid-template-columns: 56px 1fr; column-gap: 1rem; text-align: left; align-items: start; }
          .step__icon { grid-row: 1 / span 4; margin: 0; }
          .step__num, .step__title, .step__tags, .step__desc { grid-column: 2; }
          .step__tags { justify-content: flex-start; }
          .step__desc { max-width: none; }
        }

        /* Partners */
        .partners-band { background: var(--bg-secondary); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
        .partners-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 1.5rem; }
        .partner-card { text-align: center; padding: 2rem; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
        .partner-card__icon { width: 56px; height: 56px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center;
          background: var(--bg-card); border: 1px solid var(--border-hover); margin-bottom: 0.75rem; color: var(--text-tertiary);
          transition: color var(--dur-hover) var(--ease); }
        .partner-card:hover .partner-card__icon { color: var(--text-primary); }
        [data-theme="light"] .partner-card:hover .partner-card__icon { color: var(--navy); }
        .partner-card h3 { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); margin: 0; }
        .partner-card p { color: var(--text-secondary); font-size: 0.85rem; margin: 0 0 0.5rem; }

        /* Why Avalanche */
        .why-avax-grid { display: grid; gap: 1.25rem; grid-template-columns: repeat(2, 1fr); }
        .why { display: flex; gap: 1.1rem; --k-pad: 1.6rem; }
        .why__icon { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          border: 1px solid var(--border-hover); }
        .why__title { font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0 0 0.45rem; }
        .why__desc { color: var(--text-secondary); font-size: 0.875rem; line-height: 1.6; margin: 0; }
        @media (max-width: 768px) { .why-avax-grid { grid-template-columns: 1fr; } }

        /* CTA band */
        .cta-band { background: var(--navy); color: #fff; padding-block: clamp(4rem, 8vw, 7rem); margin-top: clamp(2rem, 5vw, 4rem); overflow: hidden; }
        .cta-band__inner { position: relative; display: flex; align-items: center; }
        .cta-band__text { position: relative; z-index: 1; max-width: 720px; }
        .cta-band__title { font-size: var(--fs-h2); font-weight: 800; letter-spacing: var(--tracking-title); line-height: 1.12; color: #fff; margin: 0 0 1rem; }
        .cta-band__sub { color: rgba(255, 255, 255, 0.8); font-size: 1.05rem; line-height: 1.6; margin: 0 0 2rem; max-width: 56ch; }
        .cta-band__actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .cta-band__btn { padding: 0.9rem 1.8rem; font-size: 1rem; }
        .cta-band__ghost { padding: 0.9rem 1.8rem; font-size: 1rem; color: #fff; background: transparent; border: 1px solid rgba(255, 255, 255, 0.45); }
        .cta-band__ghost:hover { color: #fff; background: rgba(255, 255, 255, 0.08); border-color: #fff; text-decoration: none; }
        .cta-band__ghost:focus-visible, .cta-band__btn:focus-visible { outline-color: #fff; }
        .cta-band__mark { position: absolute; right: -2rem; top: 50%; width: clamp(180px, 28vw, 380px); height: auto; transform: translateY(-50%);
          fill: var(--accent); opacity: 0.12; pointer-events: none; }
        @media (max-width: 768px) {
          .cta-band__mark { right: -4rem; opacity: 0.08; }
          .cta-band__actions { flex-direction: column; }
          .cta-band__btn, .cta-band__ghost { width: 100%; }
        }
      ` }} />
    </div>
  );
}
