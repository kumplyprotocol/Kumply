import { describe, it, expect, vi } from 'vitest';
import {
  KumplyClient,
  ATTESTATION_STORE_ABI,
  COMPLIANCE_GATE_ABI,
  IDENTITY_LINK_REGISTRY_ABI,
  FUJI_CONFIG,
  MAINNET_CONFIG,
  TIER_DEFINITIONS,
  TIER,
  DEPLOYMENTS,
  KUMPLY_L1_CONFIG,
  meetsTierRequirement,
} from '../src/index';
import type {
  AttestationResult,
  Attestation,
  TierConfig,
  TierRequirement,
  KumplyClientOptions,
} from '../src/types';

// ──────────────────────────────────────────────────────────────────
// Unit tests — no network calls (pure logic + structure validation)
// ──────────────────────────────────────────────────────────────────

describe('@kumply/sdk', () => {
  describe('Exports', () => {
    it('should export KumplyClient class', () => {
      expect(KumplyClient).toBeDefined();
      expect(typeof KumplyClient).toBe('function');
    });

    it('should export meetsTierRequirement function', () => {
      expect(meetsTierRequirement).toBeDefined();
      expect(typeof meetsTierRequirement).toBe('function');
    });

    it('should export ATTESTATION_STORE_ABI', () => {
      expect(ATTESTATION_STORE_ABI).toBeDefined();
      expect(Array.isArray(ATTESTATION_STORE_ABI)).toBe(true);
      expect(ATTESTATION_STORE_ABI.length).toBeGreaterThan(0);
    });

    it('should export COMPLIANCE_GATE_ABI', () => {
      expect(COMPLIANCE_GATE_ABI).toBeDefined();
      expect(Array.isArray(COMPLIANCE_GATE_ABI)).toBe(true);
    });

    it('should export IDENTITY_LINK_REGISTRY_ABI', () => {
      expect(IDENTITY_LINK_REGISTRY_ABI).toBeDefined();
      expect(Array.isArray(IDENTITY_LINK_REGISTRY_ABI)).toBe(true);
      expect(IDENTITY_LINK_REGISTRY_ABI.length).toBeGreaterThan(0);
    });

    it('should export network configs', () => {
      expect(FUJI_CONFIG).toBeDefined();
      expect(MAINNET_CONFIG).toBeDefined();
    });

    it('should export TIER_DEFINITIONS', () => {
      expect(TIER_DEFINITIONS).toBeDefined();
      expect(Array.isArray(TIER_DEFINITIONS)).toBe(true);
    });
  });

  describe('FUJI_CONFIG', () => {
    it('should have correct Fuji chain ID', () => {
      expect(FUJI_CONFIG.chainId).toBe(43113);
    });

    it('should have correct Fuji RPC URL', () => {
      expect(FUJI_CONFIG.rpcUrl).toContain('avax-test.network');
    });

    it('should have Snowtrace testnet explorer', () => {
      expect(FUJI_CONFIG.explorerUrl).toContain('testnet.snowtrace');
    });
  });

  describe('MAINNET_CONFIG', () => {
    it('should have correct mainnet chain ID', () => {
      expect(MAINNET_CONFIG.chainId).toBe(43114);
    });

    it('should have correct mainnet RPC URL', () => {
      expect(MAINNET_CONFIG.rpcUrl).toContain('avax.network');
    });

    it('should have Snowtrace explorer', () => {
      expect(MAINNET_CONFIG.explorerUrl).toContain('snowtrace.io');
    });
  });

  describe('TIER_DEFINITIONS', () => {
    it('should define exactly 5 tiers', () => {
      expect(TIER_DEFINITIONS).toHaveLength(5);
    });

    it('should have tiers numbered 1 through 5', () => {
      const tierNumbers = TIER_DEFINITIONS.map(t => t.tier);
      expect(tierNumbers).toEqual([1, 2, 3, 4, 5]);
    });

    it('should have Basic as tier 1', () => {
      expect(TIER_DEFINITIONS[0].name).toBe('Basic');
    });

    it('should have Standard as tier 2', () => {
      expect(TIER_DEFINITIONS[1].name).toBe('Standard');
    });

    it('should have Enhanced as tier 3', () => {
      expect(TIER_DEFINITIONS[2].name).toBe('Enhanced');
    });

    it('should have Business as tier 4', () => {
      expect(TIER_DEFINITIONS[3].name).toBe('Business');
    });

    it('should have Agent as tier 5', () => {
      expect(TIER_DEFINITIONS[4].name).toBe('Agent');
    });

    it('each tier should have requiredChecks array', () => {
      for (const tier of TIER_DEFINITIONS) {
        expect(Array.isArray(tier.requiredChecks)).toBe(true);
        expect(tier.requiredChecks.length).toBeGreaterThan(0);
      }
    });

    it('higher tiers should generally require more checks', () => {
      // Tier 1 (Basic) should have fewer checks than Tier 3 (Enhanced)
      expect(TIER_DEFINITIONS[0].requiredChecks.length).toBeLessThan(
        TIER_DEFINITIONS[2].requiredChecks.length
      );
    });
  });

  describe('ATTESTATION_STORE_ABI', () => {
    it('should include verify function', () => {
      const verifyFn = ATTESTATION_STORE_ABI.find(
        (item) => 'name' in item && item.name === 'verify'
      );
      expect(verifyFn).toBeDefined();
    });

    it('should include issueAttestation function', () => {
      const issueFn = ATTESTATION_STORE_ABI.find(
        (item) => 'name' in item && item.name === 'issueAttestation'
      );
      expect(issueFn).toBeDefined();
    });

    it('should include totalAttestations function', () => {
      const totalFn = ATTESTATION_STORE_ABI.find(
        (item) => 'name' in item && item.name === 'totalAttestations'
      );
      expect(totalFn).toBeDefined();
    });

    it('should include AttestationIssued event', () => {
      const event = ATTESTATION_STORE_ABI.find(
        (item) => 'name' in item && item.name === 'AttestationIssued' && item.type === 'event'
      );
      expect(event).toBeDefined();
    });

    it('should include AttestationRevoked event', () => {
      const event = ATTESTATION_STORE_ABI.find(
        (item) => 'name' in item && item.name === 'AttestationRevoked' && item.type === 'event'
      );
      expect(event).toBeDefined();
    });
  });

  describe('IDENTITY_LINK_REGISTRY_ABI', () => {
    it('should include canonicalOf, isLinked, groupSizeOf, nonces view functions', () => {
      for (const name of ['canonicalOf', 'isLinked', 'groupSizeOf', 'nonces']) {
        const fn = IDENTITY_LINK_REGISTRY_ABI.find((item) => 'name' in item && item.name === name);
        expect(fn, `expected ${name} in ABI`).toBeDefined();
      }
    });

    it('should include linkAddress and revokeLink write functions', () => {
      for (const name of ['linkAddress', 'revokeLink']) {
        const fn = IDENTITY_LINK_REGISTRY_ABI.find((item) => 'name' in item && item.name === name);
        expect(fn, `expected ${name} in ABI`).toBeDefined();
      }
    });

    it('should include LinkCreated and LinkRevoked events', () => {
      for (const name of ['LinkCreated', 'LinkRevoked']) {
        const event = IDENTITY_LINK_REGISTRY_ABI.find(
          (item) => 'name' in item && item.name === name && item.type === 'event'
        );
        expect(event, `expected ${name} event in ABI`).toBeDefined();
      }
    });
  });

  describe('KumplyClient constructor', () => {
    it('should throw if contractAddress is not provided', () => {
      expect(() => new KumplyClient({ network: 'fuji' } as any)).toThrowError(
        'contractAddress is required'
      );
    });

    it('should create an instance with valid options', () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: '0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD',
      });
      expect(client).toBeInstanceOf(KumplyClient);
    });

    it('should throw a clear error for kumply-l1 while the L1 is not active', () => {
      expect(() => new KumplyClient({
        network: 'kumply-l1',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
      })).toThrowError('network "kumply-l1" is not active yet');
    });

    it('should allow kumply-l1 with an explicit rpcUrl (own node / local devnet)', () => {
      const client = new KumplyClient({
        network: 'kumply-l1',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
        rpcUrl: 'http://127.0.0.1:9650/ext/bc/kumply/rpc',
      });
      expect(client.network).toBe('kumply-l1');
      expect(client.chainId).toBe(43210);
    });

    it('should mark KUMPLY_L1_CONFIG as not live', () => {
      expect(KUMPLY_L1_CONFIG.live).toBe(false);
      expect(KUMPLY_L1_CONFIG.chainId).toBe(43210);
    });

    it('should create an instance with mainnet network', () => {
      const client = new KumplyClient({
        network: 'mainnet',
        contractAddress: '0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD',
      });
      expect(client).toBeInstanceOf(KumplyClient);
    });

    it('should create an instance with custom RPC URL', () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: '0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD',
        rpcUrl: 'https://custom-rpc.example.com',
      });
      expect(client).toBeInstanceOf(KumplyClient);
    });

    it('should expose listTiers as a method', async () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: '0xa3Bc5564A18e107807aF41fF2a5215Db050b22dD',
      });
      const tiers = await client.listTiers();
      expect(tiers).toHaveLength(5);
    });

    it('should expose network, chainId, contractAddress and publicClient', () => {
      const client = new KumplyClient({
        network: 'mainnet',
        contractAddress: DEPLOYMENTS.mainnet.attestationStore,
      });
      expect(client.network).toBe('mainnet');
      expect(client.chainId).toBe(43114);
      expect(client.contractAddress).toBe(DEPLOYMENTS.mainnet.attestationStore);
      expect(client.publicClient).toBeDefined();
    });

    it('should report fuji network and chainId', () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
      });
      expect(client.network).toBe('fuji');
      expect(client.chainId).toBe(43113);
    });

    it('should expose hasTier as a method', () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
      });
      expect(typeof client.hasTier).toBe('function');
    });
  });

  describe('identityLinkRegistryAddress', () => {
    const FAKE_REGISTRY = '0xf1f1f1f1f1f1f1f1f1f1f1f1f1f1f1f1f1f1f1f1';

    it('is optional — constructor succeeds without it', () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
      });
      expect(client.identityLinkRegistryAddress).toBeUndefined();
    });

    it('is stored when provided', () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
        identityLinkRegistryAddress: FAKE_REGISTRY,
      });
      expect(client.identityLinkRegistryAddress).toBe(FAKE_REGISTRY);
    });

    it('rejects a malformed identityLinkRegistryAddress at construction', () => {
      expect(
        () =>
          new KumplyClient({
            network: 'fuji',
            contractAddress: DEPLOYMENTS.fuji.attestationStore,
            identityLinkRegistryAddress: 'not-an-address',
          })
      ).toThrowError('@kumply/sdk');
    });

    it('link-graph methods reject calls when identityLinkRegistryAddress was not provided', async () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
      });
      const validAddr = '0x1234567890123456789012345678901234567890';
      await expect(client.canonicalOf(validAddr)).rejects.toThrow('identityLinkRegistryAddress');
      await expect(client.isLinked(validAddr)).rejects.toThrow('identityLinkRegistryAddress');
      await expect(client.groupSizeOf(validAddr)).rejects.toThrow('identityLinkRegistryAddress');
      await expect(client.getLinkNonce(validAddr)).rejects.toThrow('identityLinkRegistryAddress');
      await expect(client.getLinkedAddresses(validAddr)).rejects.toThrow('identityLinkRegistryAddress');
    });

    it('link-graph methods reject a malformed subject address before the registry check', async () => {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
        identityLinkRegistryAddress: FAKE_REGISTRY,
      });
      await expect(client.canonicalOf('not-an-address')).rejects.toThrow('@kumply/sdk');
      await expect(client.isLinked('not-an-address')).rejects.toThrow('@kumply/sdk');
    });
  });

  describe('Address validation', () => {
    const client = new KumplyClient({
      network: 'fuji',
      contractAddress: DEPLOYMENTS.fuji.attestationStore,
    });

    // Malformed inputs never reach readContract - each of these should
    // reject synchronously with a clear SDK error, not an opaque
    // low-level viem/RPC failure.
    const badAddresses = [
      ['wrong length (too short)', '0x1234'],
      ['missing 0x prefix', 'a3Bc5564A18e107807aF41fF2a5215Db050b22dD'],
      ['non-hex characters', '0xzzzz5564A18e107807aF41fF2a5215Db050b22dD'],
      ['empty string', ''],
    ] as const;

    it.each(badAddresses)('verify() should reject a malformed address: %s', async (_label, bad) => {
      await expect(client.verify(bad)).rejects.toThrow('@kumply/sdk');
    });

    it.each(badAddresses)('getAttestation() should reject a malformed address: %s', async (_label, bad) => {
      await expect(client.getAttestation(bad)).rejects.toThrow('@kumply/sdk');
    });

    it('should name the bad input in the error message', async () => {
      await expect(client.verify('not-an-address')).rejects.toThrow('not-an-address');
    });

    it('isVerified() should reject a malformed address (inherits verify()\'s validation)', async () => {
      await expect(client.isVerified('not-an-address')).rejects.toThrow('@kumply/sdk');
    });

    it('hasTier() should reject a malformed address (inherits verify()\'s validation)', async () => {
      await expect(client.hasTier('not-an-address', 1)).rejects.toThrow('@kumply/sdk');
    });
  });

  describe('tier categories (isPersonAtLeast / isBusiness / isAgent)', () => {
    const subject = '0x2B39541935F547f0b6Ee9424C1e09d868239DbA7';

    function clientWithTier(verified: boolean, tier: number) {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
      });
      const row = verified ? [true, tier, 1790311201n, 1821847195n] : [false, 0, 0n, 0n];
      vi.spyOn(client.publicClient, 'readContract').mockResolvedValue(row as never);
      return client;
    }

    it.each([
      [1, 2, false], [2, 2, true], [3, 2, true], [4, 2, false], [5, 2, false],
      [1, 1, true], [3, 3, true], [2, 3, false],
    ])('isPersonAtLeast: tier %i at level %i -> %s', async (tier, level, expected) => {
      await expect(clientWithTier(true, tier).isPersonAtLeast(subject, level)).resolves.toBe(expected);
    });

    it('isPersonAtLeast: unverified -> false', async () => {
      await expect(clientWithTier(false, 0).isPersonAtLeast(subject, 1)).resolves.toBe(false);
    });

    it.each([0, 4, 5, 2.5, -1])('isPersonAtLeast rejects level %s', async (level) => {
      await expect(clientWithTier(true, 2).isPersonAtLeast(subject, level)).rejects.toThrow('person level must be 1, 2 or 3');
    });

    it.each([[4, true], [5, false], [3, false], [1, false]])('isBusiness: tier %i -> %s', async (tier, expected) => {
      await expect(clientWithTier(true, tier).isBusiness(subject)).resolves.toBe(expected);
    });

    it.each([[5, true], [4, false], [3, false]])('isAgent: tier %i -> %s', async (tier, expected) => {
      await expect(clientWithTier(true, tier).isAgent(subject)).resolves.toBe(expected);
    });

    it('isBusiness / isAgent: unverified -> false', async () => {
      const c = clientWithTier(false, 0);
      await expect(c.isBusiness(subject)).resolves.toBe(false);
      await expect(c.isAgent(subject)).resolves.toBe(false);
    });

    it('deprecated hasTier keeps the ladder behavior (a Tier 5 agent passes TIER.KYB)', async () => {
      await expect(clientWithTier(true, 5).hasTier(subject, TIER.KYB)).resolves.toBe(true);
    });

    it('new methods reject a malformed address', async () => {
      const c = clientWithTier(true, 4);
      await expect(c.isPersonAtLeast('0x1234', 1)).rejects.toThrow('@kumply/sdk');
      await expect(c.isBusiness('0x1234')).rejects.toThrow('@kumply/sdk');
      await expect(c.isAgent('0x1234')).rejects.toThrow('@kumply/sdk');
    });
  });

  describe('getAttestation() expiry handling', () => {
    const subject = '0x2B39541935F547f0b6Ee9424C1e09d868239DbA7';
    const verifier = '0xD65042534CE80fcb641fd6Eb99a16eBF6C0cd076';
    const now = () => Math.floor(Date.now() / 1000);

    function clientReturning(row: [boolean, number, bigint, bigint, string]) {
      const client = new KumplyClient({
        network: 'fuji',
        contractAddress: DEPLOYMENTS.fuji.attestationStore,
      });
      vi.spyOn(client.publicClient, 'readContract').mockResolvedValue(row as never);
      return client;
    }

    it('returns the record for a valid, unexpired attestation', async () => {
      const expiry = BigInt(now() + 3600);
      const client = clientReturning([true, 5, 1790311201n, expiry, verifier]);
      await expect(client.getAttestation(subject)).resolves.toEqual({
        subject,
        verified: true,
        tier: 5,
        timestamp: 1790311201,
        expiry: Number(expiry),
        verifier,
      });
    });

    it('returns null for an expired attestation even though the raw mapping still says verified', async () => {
      const client = clientReturning([true, 5, 1790311201n, BigInt(now() - 1), verifier]);
      await expect(client.getAttestation(subject)).resolves.toBeNull();
    });

    it('returns null for a never-issued or revoked address', async () => {
      const client = clientReturning([false, 0, 0n, 0n, '0x0000000000000000000000000000000000000000']);
      await expect(client.getAttestation(subject)).resolves.toBeNull();
    });
  });

  describe('TIER constants', () => {
    it('should map the five tiers to contract values', () => {
      expect(TIER.BASIC).toBe(1);
      expect(TIER.STANDARD).toBe(2);
      expect(TIER.ENHANCED).toBe(3);
      expect(TIER.KYB).toBe(4);
      expect(TIER.KYA).toBe(5);
    });
  });

  describe('DEPLOYMENTS', () => {
    it('should include mainnet and fuji deployments', () => {
      expect(DEPLOYMENTS.mainnet).toBeDefined();
      expect(DEPLOYMENTS.fuji).toBeDefined();
    });

    it('every address should be a checksummed 0x + 40 hex string', () => {
      const all = [
        DEPLOYMENTS.mainnet.attestationStore,
        DEPLOYMENTS.mainnet.complianceGate,
        DEPLOYMENTS.fuji.attestationStore,
        DEPLOYMENTS.fuji.complianceGate,
        DEPLOYMENTS.fuji.validatorSetManager,
      ];
      for (const addr of all) {
        expect(addr).toMatch(/^0x[0-9a-fA-F]{40}$/);
      }
    });

    it('mainnet and fuji stores should be distinct deployments', () => {
      expect(DEPLOYMENTS.mainnet.attestationStore).not.toBe(DEPLOYMENTS.fuji.attestationStore);
      expect(DEPLOYMENTS.mainnet.complianceGate).not.toBe(DEPLOYMENTS.fuji.complianceGate);
    });
  });

  describe('meetsTierRequirement', () => {
    const reqPerson1: TierRequirement = { kind: 'person', minLevel: 1 };
    const reqPerson2: TierRequirement = { kind: 'person', minLevel: 2 };
    const reqPerson3: TierRequirement = { kind: 'person', minLevel: 3 };
    const reqBusiness: TierRequirement = { kind: 'business' };
    const reqAgent: TierRequirement = { kind: 'agent' };

    it('tier 0 (unverified) never satisfies any requirement', () => {
      expect(meetsTierRequirement(0, reqPerson1)).toBe(false);
      expect(meetsTierRequirement(0, reqPerson2)).toBe(false);
      expect(meetsTierRequirement(0, reqPerson3)).toBe(false);
      expect(meetsTierRequirement(0, reqBusiness)).toBe(false);
      expect(meetsTierRequirement(0, reqAgent)).toBe(false);
    });

    it('tier 1 (Basic person) only satisfies person minLevel 1', () => {
      expect(meetsTierRequirement(1, reqPerson1)).toBe(true);
      expect(meetsTierRequirement(1, reqPerson2)).toBe(false);
      expect(meetsTierRequirement(1, reqPerson3)).toBe(false);
      expect(meetsTierRequirement(1, reqBusiness)).toBe(false);
      expect(meetsTierRequirement(1, reqAgent)).toBe(false);
    });

    it('tier 2 (Standard person) satisfies person minLevel 1 and 2, but not 3, business, or agent', () => {
      expect(meetsTierRequirement(2, reqPerson1)).toBe(true);
      expect(meetsTierRequirement(2, reqPerson2)).toBe(true);
      expect(meetsTierRequirement(2, reqPerson3)).toBe(false);
      expect(meetsTierRequirement(2, reqBusiness)).toBe(false);
      expect(meetsTierRequirement(2, reqAgent)).toBe(false);
    });

    it('tier 3 (Enhanced person) satisfies all person levels, but not business or agent', () => {
      expect(meetsTierRequirement(3, reqPerson1)).toBe(true);
      expect(meetsTierRequirement(3, reqPerson2)).toBe(true);
      expect(meetsTierRequirement(3, reqPerson3)).toBe(true);
      expect(meetsTierRequirement(3, reqBusiness)).toBe(false);
      expect(meetsTierRequirement(3, reqAgent)).toBe(false);
    });

    it('tier 4 (Business / KYB) only satisfies business, never person or agent', () => {
      expect(meetsTierRequirement(4, reqPerson1)).toBe(false);
      expect(meetsTierRequirement(4, reqPerson2)).toBe(false);
      expect(meetsTierRequirement(4, reqPerson3)).toBe(false);
      expect(meetsTierRequirement(4, reqBusiness)).toBe(true);
      expect(meetsTierRequirement(4, reqAgent)).toBe(false);
    });

    it('tier 5 (Agent / KYA) only satisfies agent, never person or business', () => {
      expect(meetsTierRequirement(5, reqPerson1)).toBe(false);
      expect(meetsTierRequirement(5, reqPerson2)).toBe(false);
      expect(meetsTierRequirement(5, reqPerson3)).toBe(false);
      expect(meetsTierRequirement(5, reqBusiness)).toBe(false);
      expect(meetsTierRequirement(5, reqAgent)).toBe(true);
    });

    it('exhaustive truth table across all 6 tiers and all 5 requirements', () => {
      const table: Array<[number, TierRequirement, boolean]> = [
        // Tier 0
        [0, reqPerson1, false],
        [0, reqPerson2, false],
        [0, reqPerson3, false],
        [0, reqBusiness, false],
        [0, reqAgent, false],
        // Tier 1
        [1, reqPerson1, true],
        [1, reqPerson2, false],
        [1, reqPerson3, false],
        [1, reqBusiness, false],
        [1, reqAgent, false],
        // Tier 2
        [2, reqPerson1, true],
        [2, reqPerson2, true],
        [2, reqPerson3, false],
        [2, reqBusiness, false],
        [2, reqAgent, false],
        // Tier 3
        [3, reqPerson1, true],
        [3, reqPerson2, true],
        [3, reqPerson3, true],
        [3, reqBusiness, false],
        [3, reqAgent, false],
        // Tier 4
        [4, reqPerson1, false],
        [4, reqPerson2, false],
        [4, reqPerson3, false],
        [4, reqBusiness, true],
        [4, reqAgent, false],
        // Tier 5
        [5, reqPerson1, false],
        [5, reqPerson2, false],
        [5, reqPerson3, false],
        [5, reqBusiness, false],
        [5, reqAgent, true],
      ];

      for (const [tier, req, expected] of table) {
        expect(meetsTierRequirement(tier, req)).toBe(expected);
      }
    });

    it('handles invalid / out-of-range tiers safely', () => {
      expect(meetsTierRequirement(-1, reqPerson1)).toBe(false);
      expect(meetsTierRequirement(-1, reqBusiness)).toBe(false);
      expect(meetsTierRequirement(6, reqPerson1)).toBe(false);
      expect(meetsTierRequirement(6, reqBusiness)).toBe(false);
      expect(meetsTierRequirement(6, reqAgent)).toBe(false);
      expect(meetsTierRequirement(100, reqAgent)).toBe(false);
      expect(meetsTierRequirement(1.5, reqPerson1)).toBe(false);
      expect(meetsTierRequirement(2.5, reqPerson2)).toBe(false);
      expect(meetsTierRequirement(NaN, reqPerson1)).toBe(false);
    });
  });
});
