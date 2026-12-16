// Issuer side. Signs an SD-JWT (ES256) holding two claims: birth date and
// person level. Uses only node:crypto, so it runs without installing anything.
import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto';

const b64u = (v) => Buffer.from(v).toString('base64url');

// Limits of the "1k" circuit in openac-sdk 6.0.0.
const MAX_PAYLOAD_B64 = 960;
const MAX_CLAIM_LENGTH = 128;

export function newP256Key() {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const { kty, crv, x, y } = publicKey.export({ format: 'jwk' });
  return {
    privateKey,
    publicJwk: { kty, crv, x, y },
    privateHex: Buffer.from(privateKey.export({ format: 'jwk' }).d, 'base64url').toString('hex'),
  };
}

/** "2000-06-15" -> "20000615". As a number, an earlier date is always smaller. */
export function encodeBirthDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const date = match && new Date(`${iso}T00:00:00Z`);
  if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) {
    throw new Error(`Invalid birth date: ${iso}`);
  }
  return match.slice(1).join('');
}

/**
 * Levels 1 to 3 are a ladder for people. Tier 4 (business) and tier 5 (agent)
 * are other categories, so they are refused here and never get this claim.
 */
export function encodePersonLevel(tier) {
  if (!Number.isInteger(tier) || tier < 1 || tier > 3) {
    throw new Error(`Tier ${tier} is not a person level (1 to 3)`);
  }
  return String(tier);
}

export function issueCredential({ issuer, holderPublicJwk, birthDate, tier, validDays = 30, now = new Date() }) {
  const claims = [
    ['birth_date', encodeBirthDate(birthDate)],
    ['person_level', encodePersonLevel(tier)],
  ];
  // Each claim gets its own random salt. The signed credential holds only the hashes.
  const disclosures = claims.map(([key, value]) =>
    b64u(JSON.stringify([randomBytes(16).toString('base64url'), key, value])),
  );
  if (disclosures.some((d) => d.length > MAX_CLAIM_LENGTH)) throw new Error('Claim is too long for the circuit');

  const nbf = Math.floor(now.getTime() / 1000);
  const payload = b64u(
    JSON.stringify({
      sub: 'did:example:synthetic',
      iss: 'https://issuer.example',
      nbf,
      exp: nbf + validDays * 86400,
      cnf: { jwk: holderPublicJwk },
      vc: {
        '@context': ['https://www.w3.org/2018/credentials/v1'],
        type: ['VerifiableCredential'],
        credentialSubject: {
          _sd: disclosures.map((d) => createHash('sha256').update(d).digest('base64url')),
          _sd_alg: 'sha-256',
        },
      },
    }),
  );
  if (payload.length > MAX_PAYLOAD_B64) throw new Error('Credential is too long for the circuit');

  const signingInput = `${b64u(JSON.stringify({ alg: 'ES256', typ: 'vc+sd-jwt' }))}.${payload}`;
  const signature = sign('sha256', Buffer.from(signingInput), {
    key: issuer.privateKey,
    dsaEncoding: 'ieee-p1363',
  });
  return { jwt: `${signingInput}.${b64u(signature)}`, disclosures };
}
