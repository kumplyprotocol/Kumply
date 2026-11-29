"use client";

import { useState, useEffect, useCallback, useRef, useTransition } from "react";
import { usePathname, useRouter, Link } from "@/i18n/routing";
import { useTranslations, useLocale } from "next-intl";
import { useAccount, useDisconnect } from "wagmi";
import { useAppKit } from "@reown/appkit/react";
import { useKumplyNetwork } from "@/providers/KumplyNetworkProvider";

export function Navbar() {
  const { network, setNetwork } = useKumplyNetwork();
  const t = useTranslations('Navbar');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [currentLang, setCurrentLang] = useState(locale);

  useEffect(() => {
    setCurrentLang(locale);
  }, [locale]);

  const switchLocale = (newLocale: string) => {
    const search = window.location.search;
    setCurrentLang(newLocale);
    startTransition(() => {
      router.replace(`${pathname}${search}`, { locale: newLocale });
    });
  };

  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { open } = useAppKit();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<string | null>(null);

  useEffect(() => {
    const activeTheme = document.documentElement.getAttribute('data-theme') || 'light';
    setTheme(activeTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const selectTheme = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu when navigating
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileMenuOpen]);

  // Move focus into the panel when it opens and back to the button when it closes,
  // so keyboard and screen-reader users never land on links they can't see.
  const panelRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    let frame = 0;
    if (mobileMenuOpen) {
      // Wait one frame: the panel only becomes focusable after it stops being inert/hidden.
      frame = requestAnimationFrame(() => {
        panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
      });
    } else if (wasOpen.current) {
      hamburgerRef.current?.focus();
    }
    wasOpen.current = mobileMenuOpen;
    return () => cancelAnimationFrame(frame);
  }, [mobileMenuOpen]);

  const closeMenu = useCallback(() => setMobileMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMobileMenuOpen(prev => !prev), []);

  const navLinks = [
    { href: "/" as const, label: t('home') },
    { href: "/solutions/kyc" as const, label: t('solutions') },
    { href: "/tiers" as const, label: t('tiers') },
    { href: "/demo" as const, label: t('demo') },
    { href: "/dashboard" as const, label: t('dashboard') },
    { href: "/l1" as const, label: t('l1') },
    { href: "/developers" as const, label: t('developers') },
    { href: "/docs" as const, label: t('docs') },
    { href: "/blog" as const, label: t('blog') },
    { href: "/ecosystem" as const, label: t('ecosystem') },
    { href: "/build" as const, label: t('build') },
  ];

  return (
    <>
      <nav
        role="navigation"
        aria-label="Main navigation"
        className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}
      >
        <div className="navbar__inner">
          {/* LOGO */}
          <Link href="/" className="navbar__logo">
            {theme === "dark" ? (
              <img src="/branding-kumply/svg/kumply-icon-on-dark.svg" alt="Kumply Logo" width={32} height={32} className="navbar__logo-img" />
            ) : (
              <img src="/branding-kumply/svg/kumply-icon.svg" alt="Kumply Logo" width={32} height={32} className="navbar__logo-img" />
            )}
            <span className="navbar__brand">KUMPLY</span>
          </Link>

          {/* DESKTOP NAV */}
          <div className="navbar__desktop">
            <div className="navbar__links">
              {navLinks.map(link => (
                <Link key={link.href} href={link.href} className="navbar__link btn-ghost">
                  {link.label}
                </Link>
              ))}
              <Link href="/verify" className="navbar__link navbar__link--verify">
                {t('verify')}
              </Link>
            </div>

            <div className="navbar__divider" />

            {/* NETWORK SWITCHER */}
            <div className="navbar__lang" style={{ marginRight: "0.5rem" }}>
              <button
                onClick={() => setNetwork("fuji")}
                className={`navbar__lang-btn ${network === "fuji" ? "navbar__lang-btn--active" : ""}`}
                style={network === "fuji" ? { color: "var(--accent-light)", fontWeight: 700 } : {}}
              >FUJI</button>
              <button
                onClick={() => setNetwork("mainnet")}
                className={`navbar__lang-btn ${network === "mainnet" ? "navbar__lang-btn--active" : ""}`}
                style={network === "mainnet" ? { color: "var(--accent-light)", fontWeight: 700 } : {}}
              >MAINNET</button>
            </div>

            {/* LANGUAGE SWITCHER */}
            <div className="navbar__lang">
              <button
                onClick={() => switchLocale('en')}
                disabled={isPending}
                className={`navbar__lang-btn ${currentLang === 'en' ? 'navbar__lang-btn--active' : ''}`}
              >EN</button>
              <button
                onClick={() => switchLocale('es')}
                disabled={isPending}
                className={`navbar__lang-btn ${currentLang === 'es' ? 'navbar__lang-btn--active' : ''}`}
              >ES</button>
            </div>

            {/* THEME SWITCHER */}
            <button
              onClick={toggleTheme}
              className="navbar__theme-btn"
              aria-label="Toggle theme"
              style={{ marginLeft: "0.5rem" }}
            >
              {theme === "light" ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              )}
            </button>

            {/* WALLET */}
            {mounted && isConnected ? (
              <div className="navbar__wallet">
                <span className="badge badge-success navbar__wallet-badge">
                  <span className="navbar__wallet-dot" />
                  {t('connected')}
                </span>
                <button className="btn btn-secondary navbar__wallet-btn" onClick={() => open()}>
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </button>
              </div>
            ) : (
              <button
                className="btn btn-primary navbar__connect-btn"
                onClick={() => open()}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 7V4C19 3 18 2 17 2H3C2 2 1 3 1 4V20C1 21 2 22 3 22H17C18 22 19 21 19 20V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M23 12H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M20 9L23 12L20 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('connect')}
              </button>
            )}
          </div>

          {/* MOBILE ACTIONS */}
          <div className="navbar__mobile-actions">
            <div className="navbar__lang navbar__mobile-toplang">
              <button
                onClick={() => switchLocale('en')}
                disabled={isPending}
                className={`navbar__lang-btn ${currentLang === 'en' ? 'navbar__lang-btn--active' : ''}`}
              >EN</button>
              <button
                onClick={() => switchLocale('es')}
                disabled={isPending}
                className={`navbar__lang-btn ${currentLang === 'es' ? 'navbar__lang-btn--active' : ''}`}
              >ES</button>
            </div>

            {/* MOBILE HAMBURGER */}
            <button
              ref={hamburgerRef}
              className="navbar__hamburger"
              onClick={toggleMenu}
              aria-controls="navbar-mobile-panel"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              style={{ display: 'flex' }}
            >
              <span className={`navbar__hamburger-line ${mobileMenuOpen ? 'navbar__hamburger-line--top' : ''}`} />
              <span className={`navbar__hamburger-line ${mobileMenuOpen ? 'navbar__hamburger-line--mid' : ''}`} />
              <span className={`navbar__hamburger-line ${mobileMenuOpen ? 'navbar__hamburger-line--bot' : ''}`} />
            </button>
          </div>
        </div>
      </nav>

      {/* MOBILE OVERLAY BACKDROP */}
      <div
        className={`navbar__backdrop ${mobileMenuOpen ? 'navbar__backdrop--visible' : ''}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* MOBILE SLIDE-OUT MENU */}
      <div
        id="navbar-mobile-panel"
        ref={panelRef}
        className={`navbar__mobile ${mobileMenuOpen ? 'navbar__mobile--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
      >
        <div className="navbar__mobile-inner">
          <div className="navbar__mobile-links">
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="navbar__mobile-link"
                style={{ animationDelay: mobileMenuOpen ? `${i * 0.06}s` : '0s' }}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/verify"
              onClick={closeMenu}
              className="navbar__mobile-link navbar__mobile-link--verify"
              style={{ animationDelay: mobileMenuOpen ? `${navLinks.length * 0.06}s` : '0s' }}
            >
              {t('verify')}
            </Link>
          </div>

          <div className="navbar__mobile-divider" />

          {/* MOBILE NETWORK SWITCHER */}
          <div className="navbar__mobile-lang" style={{ marginBottom: "1rem" }}>
            <button
              onClick={() => { setNetwork("fuji"); closeMenu(); }}
              className={`navbar__lang-btn navbar__lang-btn--lg ${network === "fuji" ? "navbar__lang-btn--active" : ""}`}
              style={network === "fuji" ? { color: "var(--accent-light)", fontWeight: 700 } : {}}
            >FUJI</button>
            <button
              onClick={() => { setNetwork("mainnet"); closeMenu(); }}
              className={`navbar__lang-btn navbar__lang-btn--lg ${network === "mainnet" ? "navbar__lang-btn--active" : ""}`}
              style={network === "mainnet" ? { color: "var(--accent-light)", fontWeight: 700 } : {}}
            >MAINNET</button>
          </div>

          {/* MOBILE LANGUAGE SWITCHER */}
          <div className="navbar__mobile-lang">
            <button
              onClick={() => { switchLocale('en'); closeMenu(); }}
              disabled={isPending}
              className={`navbar__lang-btn navbar__lang-btn--lg ${currentLang === 'en' ? 'navbar__lang-btn--active' : ''}`}
            >EN</button>
            <button
              onClick={() => { switchLocale('es'); closeMenu(); }}
              disabled={isPending}
              className={`navbar__lang-btn navbar__lang-btn--lg ${currentLang === 'es' ? 'navbar__lang-btn--active' : ''}`}
            >ES</button>
          </div>

          {/* MOBILE THEME SWITCHER */}
          <div className="navbar__mobile-lang" style={{ marginTop: "1rem" }}>
            <button
              onClick={() => selectTheme('light')}
              className={`navbar__lang-btn navbar__lang-btn--lg ${theme === 'light' ? 'navbar__lang-btn--active' : ''}`}
              style={theme === 'light' ? { fontWeight: 700 } : {}}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
                {t('themeLight')}
              </span>
            </button>
            <button
              onClick={() => selectTheme('dark')}
              className={`navbar__lang-btn navbar__lang-btn--lg ${theme === 'dark' || theme === null ? 'navbar__lang-btn--active' : ''}`}
              style={theme === 'dark' || theme === null ? { fontWeight: 700 } : {}}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
                {t('themeDark')}
              </span>
            </button>
          </div>

          {/* MOBILE WALLET */}
          <div className="navbar__mobile-wallet">
            {mounted && isConnected ? (
              <>
                <button
                  className="btn btn-secondary navbar__mobile-wallet-btn"
                  onClick={() => { open(); closeMenu(); }}
                >
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </button>
              </>
            ) : (
              <button
                className="btn btn-primary navbar__mobile-wallet-btn"
                onClick={() => { open(); closeMenu(); }}
              >
                {t('connect')}
              </button>
            )}
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        .navbar__mobile-actions { display: none; align-items: center; gap: 0.75rem; }
        @media (max-width: 1450px) {
          .navbar__mobile-actions { display: flex; }
        }
        @media (max-width: 380px) {
          .navbar__mobile-toplang { display: none !important; }
        }
      ` }} />
    </>
  );
}
