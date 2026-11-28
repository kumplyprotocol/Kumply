/**
 * EIP-712 typed data for IdentityLinkRegistry.linkAddress.
 *
 * Both wallets sign the same LinkRequest: the one that already holds an attestation and the one
 * being linked. An EOA (MetaMask, Core, a Privy embedded wallet) signs it with eth_signTypedData_v4.
 * A smart account (0xGasless, a Privy smart wallet, a Safe) signs it through its own SDK and is
 * checked on-chain with ERC-1271, so the smart account must already be deployed: a counterfactual
 * account's ERC-6492 signature is not accepted by the registry.
 */

/** Must match the EIP712("KumplyIdentityLinkRegistry", "1") constructor in IdentityLinkRegistry.sol. */
export const LINK_REQUEST_DOMAIN_NAME = "KumplyIdentityLinkRegistry";
export const LINK_REQUEST_DOMAIN_VERSION = "1";

/** Must match LINK_REQUEST_TYPEHASH in IdentityLinkRegistry.sol. */
export const LINK_REQUEST_TYPES = {
  LinkRequest: [
    { name: "oldAddress", type: "address" },
    { name: "newAddress", type: "address" },
    { name: "oldNonce", type: "uint256" },
    { name: "newNonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
} as const;

export interface LinkRequestMessage {
  /** Address that already holds a valid attestation. */
  oldAddress: `0x${string}`;
  /** Address to link to that identity. Must not hold its own attestation. */
  newAddress: `0x${string}`;
  /** Current registry nonce of oldAddress. */
  oldNonce: bigint;
  /** Current registry nonce of newAddress. */
  newNonce: bigint;
  /** UNIX seconds after which the signatures are no longer accepted. */
  deadline: bigint;
}

export interface LinkRequestTypedData {
  domain: {
    name: typeof LINK_REQUEST_DOMAIN_NAME;
    version: typeof LINK_REQUEST_DOMAIN_VERSION;
    chainId: number;
    verifyingContract: `0x${string}`;
  };
  types: typeof LINK_REQUEST_TYPES;
  primaryType: "LinkRequest";
  message: LinkRequestMessage;
}

/**
 * Build the typed data both wallets sign. Pure: no network calls. Pass the result straight to
 * viem's `signTypedData` (or any EIP-712 signer), once per wallet.
 */
export function buildLinkRequestTypedData(params: {
  chainId: number;
  registryAddress: `0x${string}`;
  message: LinkRequestMessage;
}): LinkRequestTypedData {
  return {
    domain: {
      name: LINK_REQUEST_DOMAIN_NAME,
      version: LINK_REQUEST_DOMAIN_VERSION,
      chainId: params.chainId,
      verifyingContract: params.registryAddress,
    },
    types: LINK_REQUEST_TYPES,
    primaryType: "LinkRequest",
    message: params.message,
  };
}
