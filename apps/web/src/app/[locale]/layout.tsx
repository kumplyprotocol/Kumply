import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "../globals.css";
import { Web3Provider } from "@/providers/Web3Provider";
import { Navbar } from "@/components/Navbar";
import { NetworkSwitchDialog } from "@/components/NetworkSwitchDialog";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/RevealObserver";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { buildMetadata } from '@/lib/page-metadata';

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-dm-sans",
});

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Meta.home");
  const title = t("title");
  return {
    ...(await buildMetadata("/", title, t("description"))),
    title: { default: `KUMPLY | ${title}`, template: "%s | KUMPLY" },
    keywords: ["KYC", "KYB", "KYA", "Know Your Agent", "AI agents", "Avalanche", "C-Chain", "attestation", "verification", "Fuji", "non-custodial", "on-chain", "MCP"],
    metadataBase: new URL("https://kumply.xyz"),
    icons: {
      icon: [
        { url: "/branding-kumply/png/favicon-16.png", sizes: "16x16", type: "image/png" },
        { url: "/branding-kumply/png/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/branding-kumply/png/favicon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/branding-kumply/png/favicon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: "/branding-kumply/png/favicon-180.png",
    },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}>) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages();
  const t = await getTranslations("Layout");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "KUMPLY Protocol",
    applicationCategory: "BlockchainApplication",
    operatingSystem: "Web",
    description: "Before your app lets a wallet or an AI agent in, KUMPLY tells you whether a verified person or company stands behind it, and at what level. Public attestations on Avalanche® C-Chain.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <html lang={locale} dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://api.avax.network" />
        <link rel="preconnect" href="https://api.avax-test.network" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('theme');
                  var theme = saved || 'light';
                  document.documentElement.setAttribute('data-theme', theme);
                } catch (e) {}
              })();
            `
          }}
        />
      </head>
      <body className={dmSans.className}>
        <a href="#main-content" className="skip-link" style={{
          position: 'absolute', left: '-9999px', top: '0', zIndex: 9999,
          padding: '1rem', background: 'var(--accent)', color: '#fff', fontWeight: 700,
        }}>{t("skip")}</a>
        <NextIntlClientProvider messages={messages}>
          <Web3Provider>
            <Navbar />
            <RevealObserver />
            <NetworkSwitchDialog />
            <main id="main-content" className="page" role="main">
              {children}
            </main>
            <Footer />
          </Web3Provider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
