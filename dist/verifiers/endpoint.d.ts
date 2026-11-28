import { TechnicalVerificationClient } from "mcp-technical-verification";
export interface EndpointVerificationInput {
    domain?: string;
    webhookUrl?: string;
    port?: number;
    minReliabilityScore?: number;
}
export interface EndpointVerificationResult {
    allowed: boolean;
    score: number;
    reason: string;
    details?: {
        sslValid?: boolean;
        webhookReachability?: boolean;
        issues?: string[];
    };
}
/**
 * Validates external infrastructure health (SSL, DNS, Webhook uptime, and SSRF security)
 * before an AgentKit action triggers an offchain call or onchain settlement.
 */
export declare function verifyEndpointSecurity(input: EndpointVerificationInput, client?: TechnicalVerificationClient): Promise<EndpointVerificationResult>;
//# sourceMappingURL=endpoint.d.ts.map