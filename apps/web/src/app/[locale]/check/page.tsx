import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/page-metadata";
import { CheckLookup } from "@/components/CheckLookup";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Check");
  return buildMetadata("/check", t("metaTitle"), t("metaDescription"));
}

export default function CheckPage() {
  return <CheckLookup />;
}
