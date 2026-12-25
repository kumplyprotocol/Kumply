import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CheckLookup } from "@/components/CheckLookup";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Check");
  return { title: t("metaTitle"), description: t("metaDescription"), robots: { index: false, follow: false }, alternates: { canonical: "/check" } };
}

export default async function CheckAgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const valid = /^\d{1,18}$/.test(id);
  return <CheckLookup initial={valid ? { kind: "agent", value: String(BigInt(id)) } : null} />;
}
