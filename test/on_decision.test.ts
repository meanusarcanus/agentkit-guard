import { describe, it, expect } from "vitest";
import { AgentGuardEngine } from "../src/policy/engine.js";
import { DEFAULT_BASE_POLICY } from "../src/policy/defaults.js";
import { AgentAction, BASE_USDC, DecisionRecord, X402Challenge } from "../src/types.js";

const blocked: AgentAction = {
  type: "transaction",
  to: "0x0000000000000000000000000000000000000000",
  value: "0.01",
  data: "0x",
  chainId: 8453
};

const allowed: AgentAction = {
  type: "transaction",
  to: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
  value: "0.01",
  data: "0x",
  chainId: 8453
};

const challenge = (nonce: string): X402Challenge => ({
  merchant: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
  amountUsdc: "1.50",
  resourceUri: "https://api.example.com/v1/intel",
  nonce,
  deadline: Math.floor(Date.now() / 1000) + 3600,
  tokenAddress: BASE_USDC,
  network: "base"
});

describe("AgentGuardEngine onDecision", () => {
  it("is off by default and the verdict is unchanged", () => {
    const plain = new AgentGuardEngine(DEFAULT_BASE_POLICY);
    const verdict = plain.evaluate(blocked, 1000);
    expect(verdict.allowed).toBe(false);
    expect(verdict.code).toBe("DESTINATION_BLOCKLISTED");
  });

  it("gets every decision, blocked and allowed, with the input and policy", () => {
    const seen: DecisionRecord[] = [];
    const engine = new AgentGuardEngine(DEFAULT_BASE_POLICY, undefined, { onDecision: (r) => seen.push(r) });

    const v1 = engine.evaluate(blocked, 1000);
    const v2 = engine.evaluate(allowed, 2000);

    expect(seen).toHaveLength(2);
    expect(seen[0]).toEqual({
      kind: "action",
      verdict: v1,
      input: blocked,
      policyName: DEFAULT_BASE_POLICY.name,
      network: DEFAULT_BASE_POLICY.network
    });
    expect(seen[0].verdict.allowed).toBe(false);
    expect(seen[1].verdict).toEqual(v2);
    expect(seen[1].verdict.allowed).toBe(true);
  });

  it("reports x402 decisions, including a replayed nonce", () => {
    const seen: DecisionRecord[] = [];
    const engine = new AgentGuardEngine(DEFAULT_BASE_POLICY, undefined, { onDecision: (r) => seen.push(r) });

    engine.evaluateX402(challenge("n-1"));
    const replay = engine.evaluateX402(challenge("n-1"));

    expect(seen.map((r) => r.kind)).toEqual(["x402", "x402"]);
    expect(replay.code).toBe("X402_NONCE_REPLAY");
    expect(seen[1].verdict.code).toBe("X402_NONCE_REPLAY");
    expect((seen[1].input as X402Challenge).nonce).toBe("n-1");
  });

  it("returns the same verdict when the callback throws", () => {
    const reference = new AgentGuardEngine(DEFAULT_BASE_POLICY).evaluate(blocked, 1000);
    const engine = new AgentGuardEngine(DEFAULT_BASE_POLICY, undefined, {
      onDecision: () => {
        throw new Error("observer down");
      }
    });

    expect(() => engine.evaluate(blocked, 1000)).not.toThrow();
    expect(engine.evaluate(blocked, 1000)).toEqual(reference);
  });

  it("ignores a callback that returns a rejected promise", async () => {
    const engine = new AgentGuardEngine(DEFAULT_BASE_POLICY, undefined, {
      onDecision: async () => {
        throw new Error("anchoring failed");
      }
    });

    const verdict = engine.evaluate(blocked, 1000);
    expect(verdict.code).toBe("DESTINATION_BLOCKLISTED");
    // Give the rejection a tick: vitest fails the run on an unhandled rejection.
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  it("hands over a copy, so mutating it cannot flip the verdict", () => {
    const engine = new AgentGuardEngine(DEFAULT_BASE_POLICY, undefined, {
      onDecision: (r) => {
        r.verdict.allowed = true;
        r.verdict.code = "APPROVED";
        (r.input as AgentAction).to = allowed.to;
      }
    });

    const verdict = engine.evaluate(blocked, 1000);
    expect(verdict.allowed).toBe(false);
    expect(verdict.code).toBe("DESTINATION_BLOCKLISTED");
    expect(blocked.to).toBe("0x0000000000000000000000000000000000000000");
  });

  it("records an allowed spend once, even when the callback throws", () => {
    const engine = new AgentGuardEngine(DEFAULT_BASE_POLICY, undefined, {
      onDecision: () => {
        throw new Error("observer down");
      }
    });
    const reference = new AgentGuardEngine(DEFAULT_BASE_POLICY);

    engine.evaluate(allowed, 1000);
    reference.evaluate(allowed, 1000);

    expect(engine.getSpendTracker().get24HourTotal("NATIVE", 1000)).toBe(
      reference.getSpendTracker().get24HourTotal("NATIVE", 1000)
    );
  });
});
