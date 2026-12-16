// Site side. Holds the trusted issuer keys and the policy. Receives only proof bytes.
import { randomBytes } from 'node:crypto';
import { compilePredicateExpression, OpenAC, requiredNormalization } from 'openac-sdk';
import { adultAtLevel, NonceStore, sameKey } from './policy.mjs';

// The order the issuer uses. Predicates are bound to claim names inside the proof.
const SCHEMA = ['birth_date', 'person_level'].map((name, index) => ({ index, name, value: '' }));

export async function createVerifier({ trustedIssuers, verifyingKeys, level = 2, now = () => new Date() }) {
  const openac = await OpenAC.init();
  const nonces = new NonceStore();
  const asked = new Map();
  return {
    request() {
      const nonce = nonces.issue(randomBytes(16).toString('base64url'), now().getTime());
      const policy = adultAtLevel(level, now());
      asked.set(nonce, policy);
      return { nonce, policy };
    },

    async check(nonce, proofBytes) {
      const policy = asked.get(nonce);
      asked.delete(nonce);
      if (!nonces.consume(nonce, now().getTime()) || !policy) return { ok: false, reason: 'unknown, used or old request' };

      const compiled = compilePredicateExpression(policy, SCHEMA);
      const result = await openac.verifyProof(proofBytes, verifyingKeys, {
        nonce,
        predicates: compiled.predicates,
        logicExpression: compiled.logicExpression,
        claimNormalization: requiredNormalization(compiled),
      });
      if (!result.valid) return { ok: false, reason: 'invalid proof' };
      // Anyone can sign a credential for themselves, so a valid proof means
      // nothing until the issuer key is one this site trusts.
      if (!trustedIssuers.some((key) => sameKey(key, result.issuerKey?.jwk))) return { ok: false, reason: 'untrusted issuer' };
      if (result.expressionResult !== true) return { ok: false, reason: 'policy not met' };
      return { ok: true };
    },
  };
}
