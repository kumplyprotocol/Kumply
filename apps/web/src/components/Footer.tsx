import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { FOOTER_COLUMNS, EXTERNAL_LINKS, CONTACT_EMAIL } from "@/components/nav-config";

export function Footer() {
  const t = useTranslations("Nav");
  const tFooter = useTranslations("Footer");
  const trademark = tFooter("trademark");

  return (
    <footer aria-label="Site footer" className="site-footer">
      <div className="container">
        <div className="footer-brand">
          <Link href="/" aria-label="KUMPLY" className="footer-brand__logo">
            <img src="/branding-kumply/svg/kumply-icon.svg" alt="" aria-hidden="true" width={28} height={28} className="footer__logo-img footer__logo-img--light" />
            <img src="/branding-kumply/svg/kumply-icon-on-dark.svg" alt="" aria-hidden="true" width={28} height={28} className="footer__logo-img footer__logo-img--dark" />
            <span>KUMPLY</span>
          </Link>
          <p>{tFooter("brandDesc")}</p>
          <div className="footer-brand__badges">
            <span className="badge badge-success">Mainnet C-Chain</span>
            <span className="badge badge-warning">Fuji Testnet</span>
          </div>
        </div>

        <div className="footer-grid">
          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.key} aria-label={t(col.key)} className="footer-col">
              <h2 className="footer-col__title">{t(col.key)}</h2>
              <ul>
                {col.items.map((i) => (
                  <li key={i.key}><Link href={i.href}>{t(`items.${i.key}.label`)}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
          <nav aria-label={t("kumply")} className="footer-col">
            <h2 className="footer-col__title">{t("kumply")}</h2>
            <ul>
              <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
              {EXTERNAL_LINKS.map((l) => (
                <li key={l.key}><a href={l.href} target="_blank" rel="noopener noreferrer">{t(`items.${l.key}.label`)} <span aria-hidden="true">↗</span></a></li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="footer-bottom-bar">
          <p className="footer-rights">{tFooter("rights")}</p>
          <div className="footer-disclaimer">
            <strong>{trademark.split(":")[0]}:</strong> {trademark.split(":").slice(1).join(":")}
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        .site-footer { border-top: 1px solid var(--border); padding: 4rem 0 2rem; margin-top: 6rem; background: var(--bg-secondary); }
        .footer-brand { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 1.5rem; margin-bottom: 2.5rem; }
        .footer-brand__logo { display: flex; align-items: center; gap: 0.6rem; text-decoration: none; }
        .footer-brand__logo:hover { text-decoration: none; }
        .footer__logo-img--light { display: none; }
        .footer__logo-img--dark { display: inline-block; }
        [data-theme="light"] .footer__logo-img--light { display: inline-block; }
        [data-theme="light"] .footer__logo-img--dark { display: none; }
        .footer-brand__logo span { font-size: 1.15rem; font-weight: 800; letter-spacing: 0.04em; color: var(--text-primary); }
        .footer-brand p { flex: 1 1 360px; max-width: 62ch; margin: 0; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6; }
        .footer-brand__badges { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .footer-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 2rem; margin-bottom: 3rem; }
        .footer-col__title { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-primary); margin: 0 0 0.9rem; }
        .footer-col ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.6rem; }
        .footer-col a { color: var(--text-secondary); font-size: 0.9rem; text-decoration: none; overflow-wrap: anywhere; transition: color 0.15s; }
        .footer-col a:hover { color: var(--text-primary); }
        .footer-bottom-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem; padding-top: 2rem; border-top: 1px solid var(--border); }
        .footer-rights { font-size: 0.85rem; color: var(--text-tertiary); margin: 0; }
        .footer-disclaimer { font-size: 0.8rem; color: var(--text-tertiary); max-width: 600px; line-height: 1.5; padding: 1rem; background: var(--bg-primary); border-radius: var(--radius-md); border: 1px solid var(--border); }
        @media (max-width: 1023px) {
          .footer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 560px) {
          .site-footer { padding: 3rem 0 1.5rem; margin-top: 4rem; }
          .footer-grid { grid-template-columns: 1fr; gap: 1.75rem; }
          .footer-col ul { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem 1rem; }
          .footer-bottom-bar { flex-direction: column; align-items: flex-start; }
        }
      ` }} />
    </footer>
  );
}
