// Loads the proving keys from ./keys and checks them against the SHA-256
// digests that openac-sdk 6.0.0 pins for its own key files.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const DIGESTS = {
  '1k_prepare_proving.key': 'b225dc96464f94b836130dca9a68f3befa658fcd07b7a9ece4693ac7dd2c015d',
  '1k_prepare_verifying.key': '1bae782997da1d6333bbcce5448aa88907a5779739b94c060c0c8de6a0f9c125',
  '1k_show_proving.key': '2f8c3a3ed83410047a8b46f2a74a97d3fa819fd81766563408109138a53cdb96',
  '1k_show_verifying.key': 'c88d52e2e1cb7a27e1ba950c85bca50fdd80663b7a4a70a32097a77113b8c7ac',
};

export async function loadKeys(openac, dir = new URL('../keys/', import.meta.url)) {
  const read = async (name) => {
    const bytes = await readFile(new URL(name, dir));
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (digest !== DIGESTS[name]) throw new Error(`${name} does not match the digest pinned by openac-sdk 6.0.0`);
    return new Uint8Array(bytes);
  };
  return openac.loadKeys({
    prepareProvingKey: await read('1k_prepare_proving.key'),
    prepareVerifyingKey: await read('1k_prepare_verifying.key'),
    showProvingKey: await read('1k_show_proving.key'),
    showVerifyingKey: await read('1k_show_verifying.key'),
  });
}
