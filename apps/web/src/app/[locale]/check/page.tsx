import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CheckLookup } from "@/components/CheckLookup";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Check");
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default function CheckPage() {
  return <CheckLookup />;
}
