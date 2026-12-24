import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import {
  ATTESTATION_STORE_ABI,
  COMPLIANCE_GATE_ABI,
  IDENTITY_LINK_REGISTRY_ABI,
  PQ_KEY_REGISTRY_ABI,
} from "../src/index";

const source = (name: string) =>
  readFileSync(join(__dirname, `../../../contracts/contracts/${name}.sol`), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");

/** True if the contract declares this function, public variable, event or error. */
const declares = (sol: string, type: string, name: string) =>
  type === "function"
    ? new RegExp(`function ${name}\\s*\\(|\\bpublic\\b[^;(){}]*\\b${name}\\b\\s*[;=]`).test(sol)
    : new RegExp(`${type} ${name}\\s*\\(`).test(sol);

const missing = (abi: readonly { type: string; name: string }[], contract: string) => {
  const sol = source(contract);
  return abi.filter((e) => !declares(sol, e.type, e.name)).map((e) => e.name);
};

describe("ABIs match the contracts in this repo", () => {
  it("AttestationStore: only the older Fuji setter is not in the current source", () => {
    expect(missing(ATTESTATION_STORE_ABI, "AttestationStore")).toEqual(["setVerificationFee"]);
  });

  it("has every fee function of the current source", () => {
    const names = ATTESTATION_STORE_ABI.map((e) => e.name) as string[];
    const inSource = [...source("AttestationStore").matchAll(/function (\w*Fees?\w*)\s*\(/g)].map((m) => m[1]);
    expect(inSource.length).toBeGreaterThan(3);
    expect(inSource.filter((n) => !names.includes(n))).toEqual([]);
  });

  it("the other contracts", () => {
    expect(missing(COMPLIANCE_GATE_ABI, "ComplianceGate")).toEqual([]);
    expect(missing(IDENTITY_LINK_REGISTRY_ABI, "IdentityLinkRegistry")).toEqual([]);
    expect(missing(PQ_KEY_REGISTRY_ABI, "PqKeyRegistry")).toEqual([]);
  });
});
