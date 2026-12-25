import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CheckLookup } from "@/components/CheckLookup";
import { parseCheckInput } from "@/lib/check-query";

// A page per address must not end up in search results: it would turn KUMPLY into an index of
// who checked or holds what. The lookup itself runs in the browser; the server only renders the form.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Check");
  return { title: t("metaTitle"), description: t("metaDescription"), robots: { index: false, follow: false }, alternates: { canonical: "/check" } };
}

export default async function CheckAddressPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  const q = parseCheckInput(decodeURIComponent(address));
  return <CheckLookup initial={q && q.kind === "address" ? q : null} />;
}
