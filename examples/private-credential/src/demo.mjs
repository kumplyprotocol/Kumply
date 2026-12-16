// End to end with synthetic people. Every "must fail" case has to fail, or the
// process exits with an error.
import assert from 'node:assert/strict';
import { OpenAC } from 'openac-sdk';
import { createHolder } from './holder.mjs';
import { issueCredential, newP256Key } from './issuer.mjs';
import { loadKeys } from './load-keys.mjs';
import { adultAtLevel } from './policy.mjs';
import { createVerifier } from './verifier.mjs';

const keys = await loadKeys(await OpenAC.init());
const issuer = newP256Key();
const stranger = newP256Key();
let clock = new Date();
const bornYearsAgo = (years, plusDays = 0) =>
  new Date(Date.UTC(clock.getUTCFullYear() - years, clock.getUTCMonth(), clock.getUTCDate() + plusDays)).toISOString().slice(0, 10);

const site = await createVerifier({
  trustedIssuers: [issuer.publicJwk],
  verifyingKeys: keys.verifyingKeys(),
  now: () => clock,
});

async function person({ birthDate, tier, signedBy = issuer, deviceKeyHex }) {
  const device = newP256Key();
  const credential = issueCredential({ issuer: signedBy, holderPublicJwk: device.publicJwk, birthDate, tier, now: clock });
  const holder = await createHolder({
    credential,
    issuerPublicJwk: signedBy.publicJwk,
    deviceKeyHex: deviceKeyHex ?? device.privateHex,
    keys,
    policy: adultAtLevel(2, clock),
  });
  return { ...holder, credential, device };
}

let failures = 0;
async function expectResult(name, expected, run) {
  let got;
  try {
    const result = await run();
    got = result.ok ? 'accepted' : `rejected: ${result.reason}`;
  } catch (error) {
    got = `no proof produced: ${error.message.split('\n')[0]}`;
  }
  const ok = expected === 'accepted' ? got === 'accepted' : got !== 'accepted';
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ->  ${got}`);
}
const ask = async (who) => {
  const request = site.request();
  return site.check(request.nonce, await who.present(request));
};

const time = async (label, run) => {
  const start = performance.now();
  const value = await run();
  console.log(`${label}: ${Math.round(performance.now() - start)} ms`);
  return value;
};

// ── Accepted ────────────────────────────────────────────────────
const ana = await time('Prepare (once per credential)', () => person({ birthDate: '2000-06-15', tier: 2 }));
const r1 = site.request();
const p1 = await time('Show (once per request)', () => ana.present(r1));
console.log(`Proof size: ${(p1.length / 1024).toFixed(0)} KiB`);
const first = await time('Verify', () => site.check(r1.nonce, p1));
await expectResult('adult, level 2', 'accepted', async () => first);
await expectResult('adult, level 3', 'accepted', async () => ask(await person({ birthDate: '1985-01-31', tier: 3 })));
await expectResult('turns 18 today', 'accepted', async () => ask(await person({ birthDate: bornYearsAgo(18), tier: 2 })));

// ── Must fail ───────────────────────────────────────────────────
await expectResult('turns 18 tomorrow', 'rejected', async () => ask(await person({ birthDate: bornYearsAgo(18, 1), tier: 2 })));
await expectResult('adult, level 1', 'rejected', async () => ask(await person({ birthDate: '2000-06-15', tier: 1 })));
await expectResult('business tier 4', 'rejected', async () => ask(await person({ birthDate: '2000-06-15', tier: 4 })));
await expectResult('signed by someone else', 'rejected', async () =>
  ask(await person({ birthDate: '2000-06-15', tier: 3, signedBy: stranger })));
await expectResult('stolen credential, other device', 'rejected', async () =>
  ask(await person({ birthDate: '2000-06-15', tier: 2, deviceKeyHex: newP256Key().privateHex })));
await expectResult('same proof sent twice', 'rejected', () => site.check(r1.nonce, p1));
await expectResult('proof made for another request', 'rejected', () => site.check(site.request().nonce, p1));
await expectResult('request answered 10 minutes later', 'rejected', async () => {
  const before = clock;
  const request = site.request();
  const proof = await ana.present(request);
  clock = new Date(before.getTime() + 10 * 60_000);
  const result = await site.check(request.nonce, proof);
  clock = before;
  return result;
});
await expectResult('holder answers an easier question', 'rejected', async () => {
  const minor = await person({ birthDate: bornYearsAgo(10), tier: 2 });
  const { nonce } = site.request();
  return site.check(nonce, await minor.present({ nonce, policy: adultAtLevel(2, new Date('2040-01-01')) }));
});
for (const [name, at] of [['start', 200], ['middle', p1.length >> 1], ['end', p1.length - 5]]) {
  await expectResult(`one byte changed (${name})`, 'rejected', async () => {
    const request = site.request();
    const proof = await ana.present(request);
    proof[at] ^= 1;
    return site.check(request.nonce, proof);
  });
}

// ── What the site receives ──────────────────────────────────────
const p2 = await ana.present(site.request());
const raw = Buffer.from(p1);
const secrets = {
  'birth date (text)': Buffer.from('20000615'),
  'credential signature': Buffer.from(ana.credential.jwt.split('.')[2], 'base64url'),
  'device public key': Buffer.from(ana.device.publicJwk.x, 'base64url'),
};
for (const [name, bytes] of Object.entries(secrets)) {
  for (const needle of [bytes, Buffer.from(bytes).reverse()]) assert.equal(raw.includes(needle), false, `${name} found in the proof`);
}
console.log(`PASS  not found in the proof bytes: ${Object.keys(secrets).join(', ')}`);

// Two visits by the same person should share only what two different people share.
const chunks = (buf) => new Set(Array.from({ length: buf.length - 31 }, (_, i) => buf.subarray(i, i + 32).toString('hex')));
const shared = (a, b) => {
  const seen = chunks(Buffer.from(a));
  return [...chunks(Buffer.from(b))].filter((c) => seen.has(c));
};
const luis = await person({ birthDate: '1990-03-03', tier: 2 });
const p3 = await luis.present(site.request());
const p4 = await ana.present(site.request());
const samePerson = shared(p2, p4);
const others = new Set(shared(p2, p3));
const onlyAna = samePerson.filter((c) => !others.has(c)).length;
console.log(`Repeated 32-byte runs, same person: ${samePerson.length}; different people: ${others.size}; only for the same person: ${onlyAna}`);
if (onlyAna > 0) failures += 1;

console.log(failures ? `${failures} check(s) did not behave as expected` : 'All checks behaved as expected');
process.exit(failures ? 1 : 0);
