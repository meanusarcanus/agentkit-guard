import { TechnicalVerificationClient, auditCompleteInfrastructureHealth, verifyWebhookEndpoint } from "mcp-technical-verification";

export interface EndpointVerificationInput {
  domain?: string;
  webhookUrl?: string;
  port?: number;
  minReliabilityScore?: number; // default: 70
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
export async function verifyEndpointSecurity(
  input: EndpointVerificationInput,
  client?: TechnicalVerificationClient
): Promise<EndpointVerificationResult> {
  const minScore = input.minReliabilityScore ?? 70;

  try {
    if (input.domain) {
      const result = client 
        ? await client.auditCompleteInfrastructureHealth({ domain: input.domain, port: input.port, webhookUrl: input.webhookUrl })
        : await auditCompleteInfrastructureHealth({ domain: input.domain, port: input.port, webhookUrl: input.webhookUrl });

      if (!result.valid) {
        return {
          allowed: false,
          score: 0,
          reason: `Infrastructure verification failed: ${result.reason || result.errorCode || "Invalid target"}`,
          details: {
            sslValid: false,
            webhookReachability: false,
            issues: result.issues || [result.reason || "Verification error"]
          }
        };
      }

      const score = result.reliabilityScore ?? 0;
      const allowed = score >= minScore;
      return {
        allowed,
        score,
        reason: allowed
          ? `Infrastructure health check passed (${result.rating || "GOOD"}) with reliability score ${score}/100.`
          : `Infrastructure reliability score ${score}/100 is below minimum threshold ${minScore}/100. Issues: ${result.issues?.join(", ") || "None"}`,
        details: {
          sslValid: result.ssl?.valid ?? false,
          webhookReachability: result.webhook ? result.webhook.valid : undefined,
          issues: result.issues || []
        }
      };
    }

    if (input.webhookUrl) {
      const probe = client
        ? await client.verifyWebhookEndpoint({ url: input.webhookUrl })
        : await verifyWebhookEndpoint({ url: input.webhookUrl });

      const allowed = probe.valid && (probe.status ? probe.status < 500 : false);
      return {
        allowed,
        score: allowed ? 100 : 0,
        reason: allowed
          ? `Webhook endpoint ${input.webhookUrl} is reachable (HTTP ${probe.status}, TTFB: ${probe.ttfbMs}ms).`
          : `Webhook verification failed: ${probe.reason || probe.errorCode || "Unreachable"}`,
        details: {
          webhookReachability: probe.valid,
          issues: probe.reason ? [probe.reason] : []
        }
      };
    }

    return {
      allowed: true,
      score: 100,
      reason: "No domain or webhook URL provided for endpoint verification; pass-through allowed."
    };
  } catch (err: any) {
    return {
      allowed: false,
      score: 0,
      reason: `Endpoint verification error: ${err.message || String(err)}`
    };
  }
}
