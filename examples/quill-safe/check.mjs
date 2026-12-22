// Reads the Quill demo L1 and checks what this example claims. Read-only: no keys, sends nothing.
//   npm ci && npm run check
// If the contracts package is compiled, it also compares the deployed bytecode with it.
import { existsSync, readFileSync } from "node:fs";
import { createPublicClient, decodeFunctionData, encodeFunctionData, http, keccak256, parseAbi, toBytes } from "viem";

const SAFE = "0x9fF34e8e799ff602169E347a2168A94414dA5c0f";
const QUILL = "0x4DCeFdfdEFc2741cBbe37A22232D70FfdF6Ea417";
const STORE = "0xf61f078a58e81aae7fd4c20368a218503e07b95d";
const SUBJECT = "0xE00311dfa3caC83389ee624d610FC0B6456523C1"; // random address made for the test
const TX = {
  addVerifier: "0xd5c04f4a0b6362db4270cfaf4cc932a8bbf0ad3c20b5b6c3be50988283aaeb2e",
  issueAttestation: "0x9cd4e3a310104c3503dd7384a9020b960229cb500e373d230429da93d355451a",
  revoke: "0xebee36857b39855000bef48b25ba5f5ff1bb443ac874255060f21a2b93942dd9",
};
const ML_DSA_87_SIGNATURE = 4627; // bytes, NIST FIPS 204

const safeAbi = parseAbi([
  "function getOwners() view returns (address[])",
  "function getThreshold() view returns (uint256)",
  "function execTransaction(address to,uint256 value,bytes data,uint8 operation,uint256 safeTxGas,uint256 baseGas,uint256 gasPrice,address gasToken,address refundReceiver,bytes signatures) payable returns (bool)",
]);
const storeAbi = parseAbi([
  "function hasRole(bytes32,address) view returns (bool)",
  "function addVerifier(address)",
  "function issueAttestation(address,uint32,uint64)",
  "function revoke(address)",
  "function verify(address) view returns (bool,uint32,uint64,uint64)",
]);

const client = createPublicClient({ transport: http("https://quill.avalanche.com/rpc", { timeout: 20_000 }) });
let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  [${detail}]` : ""}`); };
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const read = (address, abi, functionName, args = [], blockNumber) => client.readContract({ address, abi, functionName, args, blockNumber });
/** null if the call would go through, or the Safe's error code. */
const replay = async (args, from, blockNumber) => client
  .call({ account: from, to: SAFE, data: encodeFunctionData({ abi: safeAbi, functionName: "execTransaction", args }), blockNumber })
  .then(() => null, (e) => e.message.match(/GS\d{3}/)?.[0] ?? "reverted");

check("chain id is 204204, the Quill demo L1", (await client.getChainId()) === 204204);
const [owners, threshold] = await Promise.all([read(SAFE, safeAbi, "getOwners"), read(SAFE, safeAbi, "getThreshold")]);
check("the Safe needs 2 of 2 owners, and one is the Quill Verifier", threshold === 2n && owners.length === 2 && owners.some((o) => same(o, QUILL)));
const admin = `0x${"0".repeat(64)}`, verifier = keccak256(toBytes("VERIFIER_ROLE"));
check("the Safe is admin and verifier of the AttestationStore", (await read(STORE, storeAbi, "hasRole", [admin, SAFE])) && (await read(STORE, storeAbi, "hasRole", [verifier, SAFE])));
const others = [...owners, (await client.getTransaction({ hash: TX.revoke })).from];
const roles = await Promise.all(others.flatMap((a) => [admin, verifier].map((r) => read(STORE, storeAbi, "hasRole", [r, a]))));
check("neither owner alone, nor the account that sent the transactions, has a role", roles.every((r) => r === false));

const blocks = {};
for (const [name, hash] of Object.entries(TX)) {
  const [tx, receipt] = await Promise.all([client.getTransaction({ hash }), client.getTransactionReceipt({ hash })]);
  blocks[name] = receipt.blockNumber;
  const { args } = decodeFunctionData({ abi: safeAbi, data: tx.input });
  const call = decodeFunctionData({ abi: storeAbi, data: args[2] });
  check(`${name}: succeeded, sent by the Safe to the AttestationStore`, receipt.status === "success" && same(tx.to, SAFE) && same(args[0], STORE) && call.functionName === name, `block ${receipt.blockNumber}`);

  // Safe signatures: 65 bytes per owner, then the Quill part: 32 bytes of length and the ML-DSA-87 signature.
  const sig = args[9].slice(2), pq = sig.slice(2 * (130 + 32));
  check(`${name}: carries an ML-DSA-87 signature`, pq.length === 2 * ML_DSA_87_SIGNATURE, `${pq.length / 2} bytes`);
  const before = receipt.blockNumber - 1n;
  const slots = [sig.slice(0, 130), sig.slice(130, 260)], ordinary = slots.find((s) => !s.endsWith("00"));
  const bent = `0x${sig.slice(0, -2)}${sig.endsWith("00") ? "01" : "00"}`;
  const [whole, altered, alone] = await Promise.all([args[9], bent, `0x${ordinary}`].map((s) => replay([...args.slice(0, 9), s], tx.from, before)));
  check(`${name}: replayed on the block before, both signatures are accepted`, whole === null, whole ?? "");
  check(`${name}: one byte of the ML-DSA signature changed, refused`, altered !== null, altered ?? "accepted");
  check(`${name}: without the ML-DSA signature, refused`, alone !== null, alone ?? "accepted");
}

const [ok, tier] = await read(STORE, storeAbi, "verify", [SUBJECT], blocks.issueAttestation);
check("verify(subject) after issuing: true, tier 5", ok === true && tier === 5);
check("verify(subject) after revoking: false", (await read(STORE, storeAbi, "verify", [SUBJECT]))[0] === false);

const artifact = new URL("../../contracts/artifacts/contracts/AttestationStore.sol/AttestationStore.json", import.meta.url);
if (existsSync(artifact)) {
  // The last bytes are compiler metadata (a hash of file paths); their length is in the final two bytes.
  const strip = (h) => h.slice(0, -2 * (parseInt(h.slice(-4), 16) + 2));
  const built = JSON.parse(readFileSync(artifact, "utf8")).deployedBytecode;
  check("deployed code equals this repo's AttestationStore, metadata aside", strip(await client.getCode({ address: STORE })) === strip(built));
} else console.log("SKIP  bytecode comparison: compile first with `pnpm --filter @kumply/contracts compile`");

console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exit(failed ? 1 : 0);
