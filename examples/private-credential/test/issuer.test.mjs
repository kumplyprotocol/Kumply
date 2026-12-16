import assert from 'node:assert/strict';
import { createHash, createPublicKey, verify } from 'node:crypto';
import { test } from 'node:test';
import { encodeBirthDate, encodePersonLevel, issueCredential, newP256Key } from '../src/issuer.mjs';

const issue = (over = {}) => {
  const issuer = newP256Key();
  const holder = newP256Key();
  return {
    issuer,
    ...issueCredential({ issuer, holderPublicJwk: holder.publicJwk, birthDate: '2000-06-15', tier: 2, ...over }),
  };
};

test('the signature verifies against the issuer key', () => {
  const { issuer, jwt } = issue();
  const [h, p, s] = jwt.split('.');
  const key = createPublicKey({ key: issuer.publicJwk, format: 'jwk' });
  const ok = (body) =>
    verify('sha256', Buffer.from(body), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url'));
  assert.equal(ok(`${h}.${p}`), true);
  assert.equal(ok(`${h}.${p}x`), false);
});

test('the signed part holds hashes, not the claims', () => {
  const { jwt, disclosures } = issue();
  const payload = Buffer.from(jwt.split('.')[1], 'base64url').toString();
  assert.equal(payload.includes('20000615'), false);
  assert.equal(payload.includes('person_level'), false);
  assert.deepEqual(
    JSON.parse(payload).vc.credentialSubject._sd,
    disclosures.map((d) => createHash('sha256').update(d).digest('base64url')),
  );
});

test('two credentials with the same data share no hash', () => {
  const sd = (c) => JSON.parse(Buffer.from(c.jwt.split('.')[1], 'base64url')).vc.credentialSubject._sd;
  const a = sd(issue());
  assert.equal(sd(issue()).some((h) => a.includes(h)), false);
});

test('only person levels 1 to 3 can be issued', () => {
  for (const tier of [1, 2, 3]) assert.equal(encodePersonLevel(tier), String(tier));
  for (const tier of [0, 4, 5, 2.5, '2', undefined]) assert.throws(() => encodePersonLevel(tier));
  assert.throws(() => issue({ tier: 4 }));
  assert.throws(() => issue({ tier: 5 }));
});

test('impossible birth dates are refused', () => {
  assert.equal(encodeBirthDate('2000-02-29'), '20000229');
  for (const d of ['2001-02-29', '2000-13-01', '15/06/2000', '']) assert.throws(() => encodeBirthDate(d));
});
