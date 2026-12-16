// Holder side. The credential and its claims stay on the person's device.
import { OpenAC } from 'openac-sdk';

export async function createHolder({ credential, issuerPublicJwk, deviceKeyHex, keys, policy }) {
  const openac = await OpenAC.init();
  // Heavy step, once per credential.
  const precomputed = await openac.precompute({ ...credential, issuerPublicKey: issuerPublicJwk, keys, predicates: policy });
  return {
    // Light step, once per request. Returns the only bytes that leave the device.
    async present({ policy: asked, nonce }) {
      const proof = await openac.present({
        precomputed,
        verifierNonce: nonce,
        devicePrivateKey: deviceKeyHex,
        keys,
        predicates: asked,
      });
      return proof.serialize();
    },
  };
}
