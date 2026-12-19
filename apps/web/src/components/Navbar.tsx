"use client";

import { useState, useEffect, useCallback, useRef, useTransition } from "react";
import { usePathname, useRouter, Link } from "@/i18n/routing";
import { useTranslations, useLocale } from "next-intl";
import { useAccount } from "wagmi";
import { useAppKit } from "@reown/appkit/react";
import { useKumplyNetwork } from "@/providers/KumplyNetworkProvider";
import { NAV_GROUPS, isCurrent } from "@/components/nav-config";

type GroupKey = (typeof NAV_GROUPS)[number]["key"];

function Chevron() {
  return (
    <svg className="kn-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

export function Navbar() {
  const { network, setNetwork } = useKumplyNetwork();
  const t = useTranslations("Nav");
  const tOld = useTranslations("Navbar");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const { address, isConnected } = useAccount();
  const { open } = useAppKit();

  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [openGroup, setOpenGroup] = useState<GroupKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accordion, setAccordion] = useState<GroupKey | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const prefsRef = useRef<HTMLDivElement>(null);
  const prefsBtnRef = useRef<HTMLButtonElement>(null);

  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const hoverOpened = useRef<{ key: GroupKey | null; at: number }>({ key: null, at: 0 });
  const triggerRefs = useRef<Partial<Record<GroupKey, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const wasMobileOpen = useRef(false);

  useEffect(() => {
    setMounted(true);
    setTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const applyTheme = (next: "light" | "dark") => {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  };

  const switchLocale = (next: string) => {
    if (next === locale) return;
    const search = window.location.search;
    startTransition(() => router.replace(`${pathname}${search}`, { locale: next }));
  };

  // Close everything on navigation.
  useEffect(() => {
    setOpenGroup(null);
    setMobileOpen(false);
    setPrefsOpen(false);
  }, [pathname]);

  // Escape closes the open submenu (focus back on its button) or the mobile panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (prefsOpen) {
        prefsBtnRef.current?.focus();
        setPrefsOpen(false);
      } else if (openGroup) {
        triggerRefs.current[openGroup]?.focus();
        setOpenGroup(null);
      } else if (mobileOpen) {
        setMobileOpen(false);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (openGroup && navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null);
      if (prefsOpen && prefsRef.current && !prefsRef.current.contains(e.target as Node)) setPrefsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [openGroup, mobileOpen, prefsOpen]);

  // Mobile panel: body does not scroll behind it; focus moves in on open and back to the button
  // on close. The panel is inert while closed, so keyboard and screen readers never reach it.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    let frame = 0;
    if (mobileOpen) {
      frame = requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("a, button")?.focus());
    } else if (wasMobileOpen.current) {
      hamburgerRef.current?.focus();
    }
    wasMobileOpen.current = mobileOpen;
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Desktop submenus open on mouse hover (not on touch, where hover and tap would fight) and on click.
  const hoverOpen = (key: GroupKey) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    setOpenGroup((o) => {
      if (o !== key) hoverOpened.current = { key, at: Date.now() };
      return key;
    });
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenGroup(null), 160);
  };
  const onGroupBlur = (key: GroupKey) => (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenGroup((g) => (g === key ? null : g));
  };
  const onTriggerKey = (key: GroupKey) => (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpenGroup(key);
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`#kn-dd-${key} a`)?.focus());
    }
  };

  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const short = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "";
  const ctaTitle = network === "mainnet" ? t("ctaMainnetNote") : undefined;

  const networkSeg = (onPick?: () => void) => (
    <div className="kn-seg" role="group" aria-label={t("network")}>
      {(["fuji", "mainnet"] as const).map((n) => (
        <button
          key={n}
          type="button"
          className={`kn-seg__btn ${network === n ? "kn-seg__btn--on" : ""}`}
          aria-pressed={network === n}
          onClick={() => { setNetwork(n); onPick?.(); }}
        >
          <span className={`kn-dot ${n === "fuji" ? "kn-dot--test" : "kn-dot--main"}`} aria-hidden="true" />
          {n === "fuji" ? "Fuji" : "Mainnet"}
        </button>
      ))}
    </div>
  );

  const langSeg = () => (
    <div className="kn-seg" role="group" aria-label={t("language")}>
      {(["en", "es"] as const).map((l) => (
        <button key={l} type="button" lang={l} className={`kn-seg__btn ${locale === l ? "kn-seg__btn--on" : ""}`} aria-pressed={locale === l} disabled={isPending} onClick={() => switchLocale(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );

  const themeSeg = () => (
    <div className="kn-seg" role="group" aria-label={t("theme")}>
      {(["light", "dark"] as const).map((th) => (
        <button key={th} type="button" className={`kn-seg__btn ${theme === th ? "kn-seg__btn--on" : ""}`} aria-pressed={mounted ? theme === th : undefined} onClick={() => applyTheme(th)}>
          {th === "light" ? <SunIcon /> : <MoonIcon />} {th === "light" ? tOld("themeLight") : tOld("themeDark")}
        </button>
      ))}
    </div>
  );

  const groupActive = (key: GroupKey) => NAV_GROUPS.find((g) => g.key === key)!.items.some((i) => isCurrent(pathname, i.href));

  return (
    <>
      <nav ref={navRef} aria-label={t("mainNav")} className={`kn ${scrolled || mobileOpen ? "kn--solid" : ""}`}>
        <div className="kn__inner">
          <Link href="/" className="kn__logo" aria-label="KUMPLY">
            <img className="kn__mark kn__mark--light" src="/branding-kumply/svg/kumply-icon.svg" alt="" width={30} height={30} />
            <img className="kn__mark kn__mark--dark" src="/branding-kumply/svg/kumply-icon-on-dark.svg" alt="" width={30} height={30} />
            <span className="kn__brand">KUMPLY</span>
          </Link>

          {/* Desktop */}
          <div className="kn__desktop">
            <ul className="kn__menus">
              {NAV_GROUPS.map((g) => (
                <li key={g.key} className="kn-group" onPointerEnter={hoverOpen(g.key)} onPointerLeave={hoverClose}>
                  <div onBlur={onGroupBlur(g.key)}>
                    <button
                      ref={(el) => { triggerRefs.current[g.key] = el; }}
                      type="button"
                      className={`kn-trigger ${groupActive(g.key) ? "kn-trigger--active" : ""}`}
                      aria-expanded={openGroup === g.key}
                      aria-controls={`kn-dd-${g.key}`}
                      onClick={() => {
                        // A click right after hover opened this menu must not close it again.
                        // Read from a ref: the hover update may not have re-rendered yet when the click arrives.
                        if (hoverOpened.current.key === g.key && Date.now() - hoverOpened.current.at < 600) { setOpenGroup(g.key); return; }
                        setOpenGroup((o) => (o === g.key ? null : g.key));
                      }}
                      onKeyDown={onTriggerKey(g.key)}
                    >
                      {t(g.key)} <Chevron />
                    </button>
                    <div id={`kn-dd-${g.key}`} className={`kn-dd ${openGroup === g.key ? "kn-dd--open" : ""}`}>
                      <div className="kn-dd__inner">
                      <p className="kn-dd__title" aria-hidden="true">{t(g.key)}</p>
                      <ul className="kn-dd__list">
                        {g.items.map((i) => (
                          <li key={i.key + i.href}>
                            <Link href={i.href} className="kn-dd__item" aria-current={isCurrent(pathname, i.href) ? "page" : undefined} onClick={() => setOpenGroup(null)}>
                              <span className="kn-dd__label">{t(`items.${i.key}.label`)}</span>
                              <span className="kn-dd__desc">{t(`items.${i.key}.desc`)}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
              <li>
                <Link href="/blog" className={`kn-trigger ${pathname.startsWith("/blog") ? "kn-trigger--active" : ""}`} aria-current={pathname === "/blog" ? "page" : undefined}>
                  {t("blog")}
                </Link>
              </li>
            </ul>

            <div className="kn__tools">
              {networkSeg()}
              <div ref={prefsRef} className="kn-prefs">
                <button
                  ref={prefsBtnRef}
                  type="button"
                  className="kn-icon kn-icon--wide"
                  aria-expanded={prefsOpen}
                  aria-controls="kn-prefs"
                  aria-label={`${t("language")}, ${t("theme")}`}
                  onClick={() => setPrefsOpen((o) => !o)}
                >
                  <GlobeIcon /> <span lang={locale}>{locale.toUpperCase()}</span>
                </button>
                <div id="kn-prefs" className={`kn-prefs__panel ${prefsOpen ? "kn-prefs__panel--open" : ""}`} hidden={!prefsOpen}>
                  <div className="kn-prefs__row"><span>{t("language")}</span>{langSeg()}</div>
                  <div className="kn-prefs__row"><span>{t("theme")}</span>{themeSeg()}</div>
                </div>
              </div>
              {/* Light/dark switch in the bar, as on the current site. Both icons render and CSS
                  picks one from data-theme, so server and client markup match. */}
              <button
                type="button"
                className="kn-icon kn-theme"
                aria-label={t("toggleTheme")}
                title={t("toggleTheme")}
                onClick={() => applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light")}
              >
                <span className="kn-theme__sun"><SunIcon /></span>
                <span className="kn-theme__moon"><MoonIcon /></span>
              </button>
              <Link href="/verify" className="btn btn-primary kn-cta" title={ctaTitle}>
                {t("cta")}
              </Link>
              <button type="button" className="kn-connect" onClick={() => open()}>
                {mounted && isConnected ? <code>{short}</code> : t("connect")}
              </button>
            </div>
          </div>

          {/* Mobile */}
          <button
            ref={hamburgerRef}
            type="button"
            className="kn__burger"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={mobileOpen}
            aria-controls="kn-mobile"
          >
            <span className={`kn__burger-line ${mobileOpen ? "kn__burger-line--top" : ""}`} />
            <span className={`kn__burger-line ${mobileOpen ? "kn__burger-line--mid" : ""}`} />
            <span className={`kn__burger-line ${mobileOpen ? "kn__burger-line--bot" : ""}`} />
          </button>
        </div>
      </nav>

      <div
        id="kn-mobile"
        ref={panelRef}
        className={`kn-mobile ${mobileOpen ? "kn-mobile--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={t("mobileNav")}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div className="kn-mobile__inner">
          {NAV_GROUPS.map((g) => (
            <div key={g.key} className="kn-acc">
              <button
                type="button"
                className="kn-acc__btn"
                aria-expanded={accordion === g.key}
                aria-controls={`kn-acc-${g.key}`}
                onClick={() => setAccordion((a) => (a === g.key ? null : g.key))}
              >
                {t(g.key)} <Chevron />
              </button>
              <ul id={`kn-acc-${g.key}`} className="kn-acc__list" hidden={accordion !== g.key}>
                {g.items.map((i) => (
                  <li key={i.key + i.href}>
                    <Link href={i.href} className="kn-acc__item" aria-current={isCurrent(pathname, i.href) ? "page" : undefined} onClick={closeMobile}>
                      <span className="kn-dd__label">{t(`items.${i.key}.label`)}</span>
                      <span className="kn-dd__desc">{t(`items.${i.key}.desc`)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link href="/blog" className="kn-acc__btn kn-acc__btn--link" onClick={closeMobile}>{t("blog")}</Link>

          <div className="kn-mobile__settings">
            <div className="kn-mobile__row"><span>{t("network")}</span>{networkSeg(closeMobile)}</div>
            <div className="kn-mobile__row"><span>{t("language")}</span>{langSeg()}</div>
            <div className="kn-mobile__row">
              <span>{t("theme")}</span>
              {themeSeg()}
            </div>
          </div>

          <div className="kn-mobile__actions">
            <Link href="/verify" className="btn btn-primary kn-mobile__cta" onClick={closeMobile}>{t("cta")}</Link>
            {network === "mainnet" && <p className="kn-mobile__note">{t("ctaMainnetNote")}</p>}
            <button type="button" className="kn-connect kn-connect--block" onClick={() => { open(); closeMobile(); }}>
              {mounted && isConnected ? <code>{short}</code> : t("connect")}
            </button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: NAV_CSS }} />
    </>
  );
}

// Breakpoint: the full bar shows from 1024px up. Language and theme live in one small menu (the
// globe), and between 1024 and 1179px the wordmark and paddings tighten so the Spanish bar fits.
// Below 1024 the full-screen panel takes over. Heights are 64px everywhere; .page pads the same.
// Submenus open as a full-width band under the bar. The bar is solid, never blurred glass.
const NAV_CSS = `
.kn { position: fixed; inset: 0 0 auto 0; height: 64px; z-index: 100; display: flex; align-items: center;
  background: transparent; border-bottom: 1px solid transparent;
  transition: background-color 0.25s cubic-bezier(0.2,0.8,0.2,1), border-color 0.25s, box-shadow 0.25s; }
.kn--solid { background: var(--bg-primary); border-bottom-color: var(--border); }
.kn__inner { width: 100%; max-width: 1400px; margin: 0 auto; padding: 0 1.5rem; display: flex; align-items: center; gap: 1rem; }
.kn__logo { display: flex; align-items: center; gap: 0.6rem; text-decoration: none; flex-shrink: 0; }
.kn__logo:hover { text-decoration: none; }
.kn__mark--dark { display: none; }
[data-theme="dark"] .kn__mark--dark { display: block; }
[data-theme="dark"] .kn__mark--light { display: none; }
.kn__brand { font-size: 1.15rem; font-weight: 800; letter-spacing: 0.04em; color: var(--text-primary); }
.kn__desktop { display: none; flex: 1; align-items: center; justify-content: space-between; gap: 1rem; min-width: 0; }
.kn__menus { display: flex; align-items: center; gap: 0.15rem; list-style: none; margin: 0 0 0 0.75rem; padding: 0; }
.kn-group { position: static; }
.kn-trigger { display: inline-flex; align-items: center; gap: 0.3rem; background: none; border: 0; cursor: pointer;
  font: inherit; font-size: 0.9rem; font-weight: 600; color: var(--text-secondary); padding: 0.5rem 0.7rem; border-radius: 8px;
  text-decoration: none; transition: color 0.15s, background-color 0.15s; }
.kn-trigger:hover, .kn-trigger[aria-expanded="true"] { color: var(--text-primary); background: var(--bg-card); text-decoration: none; }
.kn-trigger--active { color: var(--text-primary); }
.kn-chevron { transition: transform 0.15s; }
.kn-trigger[aria-expanded="true"] .kn-chevron, .kn-acc__btn[aria-expanded="true"] .kn-chevron { transform: rotate(180deg); }
.kn-dd { display: none; position: fixed; top: 64px; left: 0; right: 0; z-index: 101;
  background: var(--bg-secondary); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border-hover);
  box-shadow: 0 16px 32px -24px rgba(11, 27, 58, 0.35); }
.kn-dd::before { content: ""; position: absolute; left: 0; right: 0; top: -16px; height: 16px; } /* hover bridge */
.kn-dd--open { display: block; animation: knIn 0.25s cubic-bezier(0.2,0.8,0.2,1); }
@keyframes knIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
.kn-dd__inner { max-width: 1400px; margin: 0 auto; padding: 1.75rem 1.5rem 2rem; display: grid; grid-template-columns: 200px 1fr; gap: 2rem; }
.kn-dd__title { margin: 0.55rem 0 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-tertiary); }
.kn-dd__list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.25rem 1rem; }
.kn-dd__item, .kn-acc__item { display: flex; flex-direction: column; gap: 0.1rem; padding: 0.55rem 0.7rem; border-radius: 8px;
  text-decoration: none; transition: background-color 0.15s; }
.kn-dd__item:hover, .kn-dd__item:focus-visible, .kn-acc__item:hover { background: var(--bg-card-hover); text-decoration: none; }
.kn-dd__item[aria-current="page"] .kn-dd__label, .kn-acc__item[aria-current="page"] .kn-dd__label { color: var(--accent-light); }
.kn-dd__label { font-size: 0.9rem; font-weight: 600; color: var(--text-primary); }
.kn-dd__desc { font-size: 0.78rem; line-height: 1.35; color: var(--text-tertiary); }
.kn-dd__desc:empty { display: none; }
.kn__tools { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
.kn-seg { display: inline-flex; gap: 2px; padding: 2px; border: 1px solid var(--border-hover); border-radius: 999px; background: var(--bg-card); }
.kn-seg__btn { display: inline-flex; align-items: center; gap: 0.35rem; border: 0; background: none; cursor: pointer; font: inherit;
  font-size: 0.75rem; font-weight: 600; color: var(--text-secondary); padding: 0.3rem 0.6rem; border-radius: 999px; transition: color 0.15s, background-color 0.15s; }
.kn-seg__btn:hover { color: var(--text-primary); }
.kn-seg__btn--on { background: var(--bg-card-hover); color: var(--text-primary); box-shadow: inset 0 0 0 1px var(--border-hover); }
.kn-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.kn-dot--test { background: var(--warning); }
.kn-dot--main { background: var(--text-secondary); } /* green is kept for "verified" only */
.kn-icon { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 999px;
  border: 1px solid var(--border-hover); background: var(--bg-card); color: var(--text-secondary); cursor: pointer; }
.kn-icon:hover { color: var(--text-primary); }
.kn-theme span { display: flex; }
.kn-theme .kn-theme__moon { display: none; }
[data-theme="light"] .kn-theme .kn-theme__sun { display: none; }
[data-theme="light"] .kn-theme .kn-theme__moon { display: flex; }
.kn-icon--wide { width: auto; gap: 0.35rem; padding: 0 0.65rem; font: inherit; font-size: 0.75rem; font-weight: 700; }
.kn-prefs { position: relative; }
.kn-prefs__panel { position: absolute; right: 0; top: calc(100% + 10px); z-index: 102; min-width: 260px; padding: 0.9rem;
  display: flex; flex-direction: column; gap: 0.75rem; background: var(--bg-secondary); border: 1px solid var(--border-hover);
  border-radius: 12px; box-shadow: 0 16px 32px -20px rgba(11, 27, 58, 0.4); }
.kn-prefs__panel[hidden] { display: none; } /* display:flex above would otherwise beat the hidden attribute */
.kn-prefs__panel--open { animation: knIn 0.25s cubic-bezier(0.2,0.8,0.2,1); }
.kn-prefs__row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; font-size: 0.82rem; color: var(--text-secondary); }
.kn-cta { padding: 0.5rem 0.95rem; font-size: 0.85rem; border-radius: 999px; white-space: nowrap; }
/* Navy, not red, in the bar: the hero already has the red button and the red diamond. */
.kn .kn-cta { background: var(--navy); color: #fff; }
[data-theme="dark"] .kn .kn-cta { background: #f1f5f9; color: var(--navy); }
.kn-connect { font: inherit; font-size: 0.85rem; font-weight: 600; white-space: nowrap; cursor: pointer; padding: 0.45rem 0.95rem;
  border-radius: 999px; background: transparent; color: var(--text-primary); border: 1px solid var(--border-hover); transition: background-color 0.15s; }
[data-theme="light"] .kn-connect { color: var(--navy); border-color: var(--navy); }
.kn-connect:hover { background: var(--bg-card-hover); }
.kn-connect code { font-family: var(--font-mono); font-size: 0.8rem; }
.kn-connect--block { width: 100%; padding: 0.75rem; font-size: 0.95rem; }
.kn__burger { margin-left: auto; display: flex; flex-direction: column; justify-content: center; gap: 5px; width: 42px; height: 42px;
  padding: 0 10px; border-radius: 10px; border: 1px solid var(--border-hover); background: var(--bg-card); cursor: pointer; }
.kn__burger-line { display: block; height: 2px; border-radius: 2px; background: var(--text-primary); transition: transform 0.25s, opacity 0.2s; }
.kn__burger-line--top { transform: translateY(7px) rotate(45deg); }
.kn__burger-line--mid { opacity: 0; }
.kn__burger-line--bot { transform: translateY(-7px) rotate(-45deg); }
.kn-mobile { position: fixed; inset: 64px 0 0 0; z-index: 99; background: var(--bg-mobile-menu); overflow-y: auto; overscroll-behavior: contain;
  opacity: 0; transform: translateY(-8px); visibility: hidden;
  transition: opacity 0.2s cubic-bezier(0.2,0.8,0.2,1), transform 0.2s cubic-bezier(0.2,0.8,0.2,1), visibility 0s linear 0.2s; }
.kn-mobile--open { opacity: 1; transform: none; visibility: visible;
  transition: opacity 0.25s cubic-bezier(0.2,0.8,0.2,1), transform 0.25s cubic-bezier(0.2,0.8,0.2,1), visibility 0s; }
.kn-mobile__inner { max-width: 640px; margin: 0 auto; padding: 0.75rem 1.25rem 2rem; display: flex; flex-direction: column; }
.kn-acc { border-bottom: 1px solid var(--border); }
.kn-acc__btn { width: 100%; display: flex; align-items: center; justify-content: space-between; background: none; border: 0; cursor: pointer;
  font: inherit; font-size: 1.1rem; font-weight: 700; color: var(--text-primary); padding: 0.95rem 0.25rem; text-decoration: none; }
.kn-acc__btn--link { border-bottom: 1px solid var(--border); }
.kn-acc__btn--link:hover { text-decoration: none; color: var(--text-primary); }
.kn-acc__list { list-style: none; margin: 0 0 0.75rem; padding: 0; }
.kn-mobile__settings { display: flex; flex-direction: column; gap: 0.75rem; padding: 1.25rem 0.25rem; }
.kn-mobile__row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; font-size: 0.9rem; color: var(--text-secondary); }
.kn-mobile__actions { display: flex; flex-direction: column; gap: 0.6rem; }
.kn-mobile__cta { width: 100%; padding: 0.8rem; border-radius: 999px; }
.kn-mobile__note { margin: 0; font-size: 0.82rem; color: var(--text-secondary); text-align: center; }
@media (min-width: 1024px) {
  .kn__desktop { display: flex; }
  .kn__burger, .kn-mobile { display: none; }
}
@media (min-width: 1024px) and (max-width: 1279px) {
  .kn__inner { padding: 0 1.25rem; gap: 0.75rem; }
  .kn__menus { margin-left: 0.25rem; }
  .kn-trigger { padding: 0.45rem 0.45rem; font-size: 0.86rem; }
  .kn__tools { gap: 0.35rem; }
  .kn-seg__btn { padding: 0.3rem 0.5rem; }
  .kn-cta, .kn-connect { padding: 0.45rem 0.75rem; font-size: 0.82rem; }
  .kn-dd__list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .kn-dd__inner { grid-template-columns: 160px 1fr; }
}
@media (min-width: 1024px) and (max-width: 1179px) {
  .kn__brand { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
}
@media (max-width: 480px) {
  .kn__inner { padding: 0 1rem; }
}
`;
