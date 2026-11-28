/**
 * Helpers for /api/link-address signature handling with smart accounts.
 *
 * viem's verifyTypedData accepts ERC-6492 signatures, which come from smart accounts that are
 * not deployed yet (counterfactual ERC-4337 accounts such as a fresh 0xGasless or Privy smart
 * wallet). IdentityLinkRegistry verifies on-chain with OpenZeppelin's SignatureChecker, which
 * only understands EOA signatures and ERC-1271 on a deployed contract. So a signature can pass
 * the API's off-chain check and still make linkAddress revert. These helpers catch that case
 * before any transaction is sent.
 */

/** ERC-6492 wrapped signatures end with this 32-byte magic value. */
export const ERC6492_MAGIC_SUFFIX = "6492649264926492649264926492649264926492649264926492649264926492";

/** A plain ECDSA signature from an EOA is 65 bytes: 0x + 130 hex chars. */
const EOA_SIGNATURE_HEX_LENGTH = 2 + 65 * 2;

export function isErc6492Signature(signature: string): boolean {
  return signature.toLowerCase().endsWith(ERC6492_MAGIC_SUFFIX);
}

export function hasDeployedCode(code: string | undefined): boolean {
  return code !== undefined && code !== "0x" && code !== "";
}

/**
 * True when `address` has no code on-chain but `signature` is not a plain EOA signature,
 * which means a smart account that has not been deployed yet signed it. The on-chain
 * registry cannot verify that, so the caller must deploy the account first.
 */
export function isUndeployedSmartAccountSignature(code: string | undefined, signature: string): boolean {
  if (hasDeployedCode(code)) return false;
  return isErc6492Signature(signature) || signature.length !== EOA_SIGNATURE_HEX_LENGTH;
}
