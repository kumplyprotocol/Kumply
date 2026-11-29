// Short tier names shared by the demo and the dashboard, in the same words /tiers uses.
// Tiers 1-3 are a ladder for people; 4 (business) and 5 (agent) are separate categories.
const LABELS = {
  en: { 0: "None", 1: "Basic", 2: "Standard", 3: "Enhanced", 4: "Business / KYB", 5: "Agent / KYA" },
  es: { 0: "Ninguno", 1: "Básico", 2: "Estándar", 3: "Avanzado", 4: "Empresa / KYB", 5: "Agente / KYA" },
} as const;

export function tierLabel(tier: number, locale: string): string {
  const map = LABELS[locale === "es" ? "es" : "en"] as Record<number, string>;
  return map[tier] ?? `Tier ${tier}`;
}
