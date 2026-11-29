export type CheckQuery = { kind: "address"; value: string } | { kind: "agent"; value: string };

const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
const AGENT_RE = /^(?:agent|agente)?\s*#?\s*(\d{1,18})$/i;

/** Turns what the person typed into a query, or null when it is neither an address nor an agent number. */
export function parseCheckInput(raw: string): CheckQuery | null {
  const s = raw.trim();
  if (ADDRESS_RE.test(s)) return { kind: "address", value: s };
  const m = s.match(AGENT_RE);
  if (m) return { kind: "agent", value: String(BigInt(m[1])) };
  return null;
}
