import { z } from "zod";
export declare const NetworkIdSchema: z.ZodEnum<["base", "base-sepolia", "ethereum", "arbitrum", "optimism"]>;
export type NetworkId = z.infer<typeof NetworkIdSchema>;
export declare const ChainIdToNetwork: Record<number, NetworkId>;
export declare const NetworkToChainId: Record<NetworkId, number>;
export declare const BASE_USDC: string;
export declare const BASE_SEPOLIA_USDC: string;
export declare const SpendingLimitsSchema: z.ZodObject<{
    maxNativePerTx: z.ZodDefault<z.ZodString>;
    maxNativeDaily: z.ZodDefault<z.ZodString>;
    maxTokenPerTx: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    maxTokenDaily: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    maxNativePerTx: string;
    maxNativeDaily: string;
    maxTokenPerTx: Record<string, string>;
    maxTokenDaily: Record<string, string>;
}, {
    maxNativePerTx?: string | undefined;
    maxNativeDaily?: string | undefined;
    maxTokenPerTx?: Record<string, string> | undefined;
    maxTokenDaily?: Record<string, string> | undefined;
}>;
export type SpendingLimits = z.infer<typeof SpendingLimitsSchema>;
export declare const AllowlistsSchema: z.ZodObject<{
    destinations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    tokens: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    methods: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    destinations: string[];
    tokens: string[];
    methods: string[];
}, {
    destinations?: string[] | undefined;
    tokens?: string[] | undefined;
    methods?: string[] | undefined;
}>;
export type Allowlists = z.infer<typeof AllowlistsSchema>;
export declare const BlocklistsSchema: z.ZodObject<{
    destinations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    dangerousSelectors: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    destinations: string[];
    dangerousSelectors: string[];
}, {
    destinations?: string[] | undefined;
    dangerousSelectors?: string[] | undefined;
}>;
export type Blocklists = z.infer<typeof BlocklistsSchema>;
export declare const X402ConfigSchema: z.ZodObject<{
    enabled: z.ZodDefault<z.ZodBoolean>;
    allowedMerchantDomains: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    maxPaymentPerChallengeUsdc: z.ZodDefault<z.ZodString>;
    maxDailyX402Usdc: z.ZodDefault<z.ZodString>;
    allowedTokens: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    enabled: boolean;
    allowedMerchantDomains: string[];
    maxPaymentPerChallengeUsdc: string;
    maxDailyX402Usdc: string;
    allowedTokens: string[];
}, {
    enabled?: boolean | undefined;
    allowedMerchantDomains?: string[] | undefined;
    maxPaymentPerChallengeUsdc?: string | undefined;
    maxDailyX402Usdc?: string | undefined;
    allowedTokens?: string[] | undefined;
}>;
export type X402Config = z.infer<typeof X402ConfigSchema>;
export declare const PromptInjectionDefenseSchema: z.ZodObject<{
    enabled: z.ZodDefault<z.ZodBoolean>;
    strictMode: z.ZodDefault<z.ZodBoolean>;
    blockedPatterns: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    enabled: boolean;
    strictMode: boolean;
    blockedPatterns: string[];
}, {
    enabled?: boolean | undefined;
    strictMode?: boolean | undefined;
    blockedPatterns?: string[] | undefined;
}>;
export type PromptInjectionDefense = z.infer<typeof PromptInjectionDefenseSchema>;
export declare const GuardPolicySchema: z.ZodObject<{
    name: z.ZodDefault<z.ZodString>;
    network: z.ZodDefault<z.ZodEnum<["base", "base-sepolia", "ethereum", "arbitrum", "optimism"]>>;
    spendingLimits: z.ZodDefault<z.ZodObject<{
        maxNativePerTx: z.ZodDefault<z.ZodString>;
        maxNativeDaily: z.ZodDefault<z.ZodString>;
        maxTokenPerTx: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
        maxTokenDaily: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        maxNativePerTx: string;
        maxNativeDaily: string;
        maxTokenPerTx: Record<string, string>;
        maxTokenDaily: Record<string, string>;
    }, {
        maxNativePerTx?: string | undefined;
        maxNativeDaily?: string | undefined;
        maxTokenPerTx?: Record<string, string> | undefined;
        maxTokenDaily?: Record<string, string> | undefined;
    }>>;
    allowlists: z.ZodDefault<z.ZodObject<{
        destinations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        tokens: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        methods: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        destinations: string[];
        tokens: string[];
        methods: string[];
    }, {
        destinations?: string[] | undefined;
        tokens?: string[] | undefined;
        methods?: string[] | undefined;
    }>>;
    blocklists: z.ZodDefault<z.ZodObject<{
        destinations: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        dangerousSelectors: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        destinations: string[];
        dangerousSelectors: string[];
    }, {
        destinations?: string[] | undefined;
        dangerousSelectors?: string[] | undefined;
    }>>;
    x402Config: z.ZodDefault<z.ZodObject<{
        enabled: z.ZodDefault<z.ZodBoolean>;
        allowedMerchantDomains: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        maxPaymentPerChallengeUsdc: z.ZodDefault<z.ZodString>;
        maxDailyX402Usdc: z.ZodDefault<z.ZodString>;
        allowedTokens: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        enabled: boolean;
        allowedMerchantDomains: string[];
        maxPaymentPerChallengeUsdc: string;
        maxDailyX402Usdc: string;
        allowedTokens: string[];
    }, {
        enabled?: boolean | undefined;
        allowedMerchantDomains?: string[] | undefined;
        maxPaymentPerChallengeUsdc?: string | undefined;
        maxDailyX402Usdc?: string | undefined;
        allowedTokens?: string[] | undefined;
    }>>;
    promptInjectionDefense: z.ZodDefault<z.ZodObject<{
        enabled: z.ZodDefault<z.ZodBoolean>;
        strictMode: z.ZodDefault<z.ZodBoolean>;
        blockedPatterns: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        enabled: boolean;
        strictMode: boolean;
        blockedPatterns: string[];
    }, {
        enabled?: boolean | undefined;
        strictMode?: boolean | undefined;
        blockedPatterns?: string[] | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    network: "base" | "base-sepolia" | "ethereum" | "arbitrum" | "optimism";
    spendingLimits: {
        maxNativePerTx: string;
        maxNativeDaily: string;
        maxTokenPerTx: Record<string, string>;
        maxTokenDaily: Record<string, string>;
    };
    allowlists: {
        destinations: string[];
        tokens: string[];
        methods: string[];
    };
    blocklists: {
        destinations: string[];
        dangerousSelectors: string[];
    };
    x402Config: {
        enabled: boolean;
        allowedMerchantDomains: string[];
        maxPaymentPerChallengeUsdc: string;
        maxDailyX402Usdc: string;
        allowedTokens: string[];
    };
    promptInjectionDefense: {
        enabled: boolean;
        strictMode: boolean;
        blockedPatterns: string[];
    };
}, {
    name?: string | undefined;
    network?: "base" | "base-sepolia" | "ethereum" | "arbitrum" | "optimism" | undefined;
    spendingLimits?: {
        maxNativePerTx?: string | undefined;
        maxNativeDaily?: string | undefined;
        maxTokenPerTx?: Record<string, string> | undefined;
        maxTokenDaily?: Record<string, string> | undefined;
    } | undefined;
    allowlists?: {
        destinations?: string[] | undefined;
        tokens?: string[] | undefined;
        methods?: string[] | undefined;
    } | undefined;
    blocklists?: {
        destinations?: string[] | undefined;
        dangerousSelectors?: string[] | undefined;
    } | undefined;
    x402Config?: {
        enabled?: boolean | undefined;
        allowedMerchantDomains?: string[] | undefined;
        maxPaymentPerChallengeUsdc?: string | undefined;
        maxDailyX402Usdc?: string | undefined;
        allowedTokens?: string[] | undefined;
    } | undefined;
    promptInjectionDefense?: {
        enabled?: boolean | undefined;
        strictMode?: boolean | undefined;
        blockedPatterns?: string[] | undefined;
    } | undefined;
}>;
export type GuardPolicy = z.infer<typeof GuardPolicySchema>;
export declare const AgentActionSchema: z.ZodObject<{
    type: z.ZodDefault<z.ZodEnum<["transaction", "x402_payment", "contract_call", "message_sign"]>>;
    to: z.ZodString;
    value: z.ZodDefault<z.ZodString>;
    data: z.ZodDefault<z.ZodString>;
    chainId: z.ZodDefault<z.ZodNumber>;
    reasoningTrace: z.ZodOptional<z.ZodString>;
    userInput: z.ZodOptional<z.ZodString>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    value: string;
    type: "transaction" | "x402_payment" | "contract_call" | "message_sign";
    to: string;
    data: string;
    chainId: number;
    reasoningTrace?: string | undefined;
    userInput?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}, {
    to: string;
    value?: string | undefined;
    type?: "transaction" | "x402_payment" | "contract_call" | "message_sign" | undefined;
    data?: string | undefined;
    chainId?: number | undefined;
    reasoningTrace?: string | undefined;
    userInput?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type AgentAction = z.infer<typeof AgentActionSchema>;
export declare const X402ChallengeSchema: z.ZodObject<{
    merchant: z.ZodString;
    amountUsdc: z.ZodString;
    resourceUri: z.ZodString;
    nonce: z.ZodString;
    deadline: z.ZodNumber;
    tokenAddress: z.ZodDefault<z.ZodString>;
    network: z.ZodDefault<z.ZodEnum<["base", "base-sepolia", "ethereum", "arbitrum", "optimism"]>>;
}, "strip", z.ZodTypeAny, {
    network: "base" | "base-sepolia" | "ethereum" | "arbitrum" | "optimism";
    merchant: string;
    amountUsdc: string;
    resourceUri: string;
    nonce: string;
    deadline: number;
    tokenAddress: string;
}, {
    merchant: string;
    amountUsdc: string;
    resourceUri: string;
    nonce: string;
    deadline: number;
    network?: "base" | "base-sepolia" | "ethereum" | "arbitrum" | "optimism" | undefined;
    tokenAddress?: string | undefined;
}>;
export type X402Challenge = z.infer<typeof X402ChallengeSchema>;
export type VerdictCode = "APPROVED" | "EXCEEDS_SPEND_LIMIT" | "UNAUTHORIZED_DESTINATION" | "DANGEROUS_CALLDATA" | "UNLIMITED_APPROVAL_ATTACK" | "PROMPT_INJECTION_DETECTED" | "X402_INVALID_CHALLENGE" | "X402_EXCEEDS_CAP" | "X402_NONCE_REPLAY" | "CHAIN_MISMATCH" | "DESTINATION_BLOCKLISTED" | "INVALID_DESTINATION" | "UNRECOGNIZED_CALLDATA" | "MALFORMED_ACTION";
export interface Verdict {
    allowed: boolean;
    code: VerdictCode;
    reason: string;
    riskScore: number;
    timestamp: number;
    diagnostics?: Record<string, unknown>;
}
/**
 * What `onDecision` receives after each `evaluate()` or `evaluateX402()` call.
 * It is a copy: changing it cannot change the verdict the engine returned.
 */
export interface DecisionRecord {
    kind: "action" | "x402";
    verdict: Verdict;
    /** The action or x402 challenge that was evaluated. */
    input: AgentAction | X402Challenge;
    policyName: string;
    network: NetworkId;
}
export interface AgentGuardEngineOptions {
    /**
     * Optional, off by default. Called synchronously with every decision, allowed or blocked.
     * A callback that throws (or returns a rejected promise) is ignored: the verdict is
     * returned unchanged, so the engine stays fail-closed.
     */
    onDecision?: (record: DecisionRecord) => void;
}
//# sourceMappingURL=types.d.ts.map