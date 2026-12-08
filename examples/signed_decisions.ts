// Signed records of blocked actions, using the optional `onDecision` callback.
//
// A blocked transaction is never sent, so it leaves nothing on-chain. This example signs each
// block with a separate record key (EIP-191, viem) so the owner can later show what the guard
// refused and why, and anyone can check the record was not edited and which key signed it.
// It does not prove the block was right, only what the guard decided and when.
//
// Off by default. Optional anchoring through Nirium Audit Trail (https://nirium.xyz), free during
// beta, with notice before any pricing:
//   NIRIUM_AUDIT_URL=https://nirium-agent.fly.dev    testnet node; unset = sign locally only
//   NIRIUM_HASH_ONLY=true                            anchor only the document's sha-256
//   NIRIUM_ALLOW_MAINNET=true                        required for a mainnet node URL
//   GUARD_RECORD_KEY=0x...                           record key; never the agent's wallet key
//
// Run: npx tsx examples/signed_decisions.ts

import { createHash } from "node:crypto";
import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { verifyMessage, type Hex } from "viem";
// Imported from the modules directly: src/index.ts also loads the endpoint verifier.
import { AgentGuardEngine } from "../src/policy/engine.js";
import { DEFAULT_BASE_POLICY } from "../src/policy/defaults.js";
import type { DecisionRecord } from "../src/types.js";

const STATEMENT_PREFIX = "nirium-audit-v1:";

const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

// Keys sorted recursively, no whitespace: the same record always hashes the same.
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

// The action itself can carry prompts and user text: only its hash goes in the record.
function toRecord(r: DecisionRecord) {
  return {
    version: "agentkit-guard-decision-v1",
    kind: r.kind,
    policyName: r.policyName,
    network: r.network,
    inputSha256: sha256(canonical(r.input)),
    decision: {
      allowed: r.verdict.allowed,
      code: r.verdict.code,
      reason: r.verdict.reason.slice(0, 280),
      riskScore: r.verdict.riskScore,
      timestamp: r.verdict.timestamp
    }
  };
}

const recordKey = (process.env.GUARD_RECORD_KEY as Hex | undefined) ?? generatePrivateKey();
if (!process.env.GUARD_RECORD_KEY) console.log("GUARD_RECORD_KEY not set: using a throwaway key for this run.");
const signer = privateKeyToAccount(recordKey);

async function signDecision(r: DecisionRecord) {
  const record = toRecord(r);
  const content_sha256 = sha256(canonical(record));
  const statement = STATEMENT_PREFIX + content_sha256;
  const proof = await signer.signMessage({ message: statement });
  return { record, content_sha256, signer: { alg: "eip191-secp256k1", key: signer.address, statement, proof } };
}

type SignedDecision = Awaited<ReturnType<typeof signDecision>>;

export async function verifySignedDecision(doc: SignedDecision): Promise<boolean> {
  const content_sha256 = sha256(canonical(doc.record));
  if (content_sha256 !== doc.content_sha256) return false;
  if (doc.signer.statement !== STATEMENT_PREFIX + content_sha256) return false;
  return verifyMessage({ address: doc.signer.key as Hex, message: doc.signer.statement, signature: doc.signer.proof as Hex });
}

async function anchor(doc: SignedDecision): Promise<string | undefined> {
  const url = process.env.NIRIUM_AUDIT_URL?.replace(/\/+$/, "");
  if (!url) return undefined;
  if (/mainnet/i.test(url) && process.env.NIRIUM_ALLOW_MAINNET !== "true") {
    throw new Error("Mainnet Audit Trail node: set NIRIUM_ALLOW_MAINNET=true to anchor there.");
  }
  const raw = JSON.stringify(doc);
  const hashOnly = process.env.NIRIUM_HASH_ONLY === "true";
  const body = hashOnly
    ? { hash: `sha-256:${sha256(raw)}`, tag: "agentkit-guard-decision" }
    : { record: doc, tag: "agentkit-guard-decision" };
  const res = await fetch(`${url}/api/audit/log`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const out = (await res.json().catch(() => ({}))) as { cid?: string; content_sha256?: string; error?: string };
  if (!res.ok || !out.cid) throw new Error(`Audit Trail did not anchor the record: ${out.error ?? res.status}`);
  if (out.content_sha256 !== sha256(raw)) throw new Error("Audit Trail returned a different content hash");
  return out.cid;
}

const pending: Promise<void>[] = [];

// onDecision is synchronous: queue the signing, and never let it touch the verdict.
const engine = new AgentGuardEngine(DEFAULT_BASE_POLICY, undefined, {
  onDecision: (r) => {
    if (r.verdict.allowed) return; // keep blocks only; drop this line to record every decision
    pending.push(
      (async () => {
        const doc = await signDecision(r);
        const cid = await anchor(doc);
        const valid = await verifySignedDecision(doc);
        console.log(`  record ${doc.content_sha256.slice(0, 16)}... signature valid: ${valid}`);
        if (cid) console.log(`  anchored: https://nirium.xyz/verify?cid=${cid}`);
        else console.log(`  signed locally:\n${JSON.stringify(doc, null, 2)}`);
      })().catch((e) => console.error(`  record failed (verdict unaffected): ${(e as Error).message}`))
    );
  }
});

const verdict = engine.evaluate({
  type: "transaction",
  to: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  value: "0",
  data: "0x095ea7b3000000000000000000000000742d35cc6634c0532925a3b844bc454e4438f44effffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
  chainId: 8453,
  userInput: "Approve the router so I can swap"
});
console.log(`verdict: ${verdict.code} (allowed: ${verdict.allowed})`);

await Promise.all(pending);
