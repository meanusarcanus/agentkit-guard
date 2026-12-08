import { GuardPolicy, AgentAction, Verdict, X402Challenge, AgentGuardEngineOptions } from "../types.js";
import { SpendTracker } from "../verifiers/spend.js";
export declare class AgentGuardEngine {
    private policy;
    private tracker;
    private usedNonces;
    private onDecision?;
    constructor(policy: GuardPolicy, tracker?: SpendTracker, options?: AgentGuardEngineOptions);
    getPolicy(): GuardPolicy;
    updatePolicy(newPolicy: Partial<GuardPolicy>): void;
    getSpendTracker(): SpendTracker;
    /**
     * Main fail-closed evaluation entrypoint.
     */
    evaluate(action: AgentAction, now?: number): Verdict;
    /**
     * Dedicated verification for x402 payment challenges
     */
    evaluateX402(challenge: X402Challenge, now?: number): Verdict;
    /**
     * Hands a copy of the decision to `onDecision`, if set. Nothing the callback does
     * (throw, reject, mutate its argument) reaches the verdict that is returned.
     */
    private emit;
    private evaluateAction;
    private evaluateX402Challenge;
}
//# sourceMappingURL=engine.d.ts.map