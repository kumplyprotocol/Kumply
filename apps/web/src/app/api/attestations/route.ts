import { NextResponse } from "next/server";
import { DEPLOYMENTS } from "@kumply/sdk";
import { fetchAttestationSummary } from "@/lib/attestation-logs";

export const maxDuration = 15;

/** GET /api/attestations?network=fuji|mainnet: totals by tier and the latest 50, for /dashboard. */
export async function GET(request: Request) {
  const network = new URL(request.url).searchParams.get("network");
  if (network !== "fuji" && network !== "mainnet") {
    return NextResponse.json({ error: "network must be fuji or mainnet" }, { status: 400 });
  }
  try {
    const summary = await fetchAttestationSummary(
      network === "mainnet" ? 43114 : 43113,
      DEPLOYMENTS[network].attestationStore,
      (url) => fetch(url, { signal: AbortSignal.timeout(10_000), next: { revalidate: 60 } })
    );
    return NextResponse.json(summary, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (err) {
    console.error("attestations:", err);
    return NextResponse.json({ error: "Could not read the attestation history" }, { status: 502 });
  }
}
