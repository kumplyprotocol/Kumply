// The question the site asks. The verifier builds it, never the holder.

/** Latest birth date (YYYYMMDD as a number) that is already `years` old at `now`, in UTC. */
export function birthDateCutoff(years, now = new Date()) {
  const y = now.getUTCFullYear() - years;
  return y * 10000 + (now.getUTCMonth() + 1) * 100 + now.getUTCDate();
}

/**
 * "18 or older AND person level 2 or higher".
 *
 * openac-sdk 6.0.0 allows two predicates per proof, so the upper bound of the
 * usual check (tier >= 2 && tier <= 3) does not fit here. It is enforced at
 * issuance instead: `person_level` is a separate claim that only holds 1 to 3.
 * Do not point this policy at a raw `tier` claim.
 */
export function adultAtLevel(level, now = new Date()) {
  if (!Number.isInteger(level) || level < 1 || level > 3) throw new Error(`Invalid person level: ${level}`);
  return {
    all: [
      { claim: 'birth_date', op: '<=', value: birthDateCutoff(18, now), format: 'uint' },
      { claim: 'person_level', op: '>=', value: level, format: 'uint' },
    ],
  };
}

/** Every request gets a fresh nonce, accepted once and only while it is recent. */
export class NonceStore {
  #issued = new Map();
  constructor(ttlMs = 5 * 60_000) {
    this.ttlMs = ttlMs;
  }
  issue(nonce, nowMs = Date.now()) {
    this.#issued.set(nonce, nowMs);
    return nonce;
  }
  consume(nonce, nowMs = Date.now()) {
    const at = this.#issued.get(nonce);
    this.#issued.delete(nonce);
    return at !== undefined && nowMs - at <= this.ttlMs;
  }
}

export const sameKey = (a, b) => Boolean(a && b) && a.x === b.x && a.y === b.y;
