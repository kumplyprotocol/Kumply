import { describe, it, expect } from 'vitest';
import {
  ERC6492_MAGIC_SUFFIX,
  hasDeployedCode,
  isErc6492Signature,
  isUndeployedSmartAccountSignature,
} from '../src/link-signatures';

const EOA_SIG = '0x' + 'ab'.repeat(65);
const ERC6492_SIG = '0x' + 'cd'.repeat(200) + ERC6492_MAGIC_SUFFIX;
const ERC1271_SIG = '0x' + 'ef'.repeat(97); // e.g. a module-wrapped smart account signature
const ACCOUNT_CODE = '0x6080604052';

describe('link-signatures', () => {
  it('detects ERC-6492 wrapped signatures', () => {
    expect(isErc6492Signature(ERC6492_SIG)).toBe(true);
    expect(isErc6492Signature(ERC6492_SIG.toUpperCase().replace('0X', '0x'))).toBe(true);
    expect(isErc6492Signature(EOA_SIG)).toBe(false);
  });

  it('treats empty code as not deployed', () => {
    expect(hasDeployedCode(undefined)).toBe(false);
    expect(hasDeployedCode('0x')).toBe(false);
    expect(hasDeployedCode(ACCOUNT_CODE)).toBe(true);
  });

  it('lets a plain EOA signature through', () => {
    expect(isUndeployedSmartAccountSignature(undefined, EOA_SIG)).toBe(false);
    expect(isUndeployedSmartAccountSignature('0x', EOA_SIG)).toBe(false);
  });

  it('flags a counterfactual smart account (no code, non-EOA signature)', () => {
    expect(isUndeployedSmartAccountSignature(undefined, ERC6492_SIG)).toBe(true);
    expect(isUndeployedSmartAccountSignature('0x', ERC1271_SIG)).toBe(true);
  });

  it('lets a deployed smart account through, whatever its signature format', () => {
    expect(isUndeployedSmartAccountSignature(ACCOUNT_CODE, ERC1271_SIG)).toBe(false);
    expect(isUndeployedSmartAccountSignature(ACCOUNT_CODE, EOA_SIG)).toBe(false);
  });
});
