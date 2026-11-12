import { isAddress, getAddress } from "viem";
import { X402Challenge, X402Config } from "../types.js";
import { SpendTracker, validateTokenSpend } from "./spend.js";

export interface X402ValidationResult {
  valid: boolean;
  error?: string;
  code?:
    | "X402_DISABLED"
    | "X402_EXPIRED"
    | "X402_UNAUTHORIZED_MERCHANT"
    | "X402_INVALID_TOKEN"
    | "X402_EXCEEDS_CAP"
    | "X402_NONCE_REPLAY"
    | "X402_MALFORMED";
  sanitizedChallenge?: X402Challenge;
}

export function validateX402Challenge(
  challenge: X402Challenge,
  config: X402Config,
  tracker?: SpendTracker,
  now: number = Date.now(),
  usedNonces?: Set<string>
): X402ValidationResult {
  if (!config.enabled) {
    return {
      valid: false,
      code: "X402_DISABLED",
      error: "x402 automatic payments are disabled by policy"
    };
  }

  // Check merchant address validity
  if (!isAddress(challenge.merchant)) {
    return {
      valid: false,
      code: "X402_MALFORMED",
      error: `Invalid merchant Ethereum address: ${challenge.merchant}`
    };
  }

  // Check nonce validity and anti-replay
  if (!challenge.nonce || typeof challenge.nonce !== "string" || challenge.nonce.trim() === "") {
    return {
      valid: false,
      code: "X402_MALFORMED",
      error: "Missing or invalid x402 payment challenge nonce"
    };
  }

  if (usedNonces && usedNonces.has(challenge.nonce)) {
    return {
      valid: false,
      code: "X402_NONCE_REPLAY",
      error: `Blocked x402 replay attack: Nonce '${challenge.nonce}' has already been consumed`
    };
  }

  // Check deadline (unix seconds or milliseconds)
  const deadlineMs = challenge.deadline > 1000000000000 ? challenge.deadline : challenge.deadline * 1000;
  if (deadlineMs < now) {
    return {
      valid: false,
      code: "X402_EXPIRED",
      error: `x402 challenge expired at ${new Date(deadlineMs).toISOString()}`
    };
  }

  // Strict format validation for amountUsdc
  const cleanAmount = (challenge.amountUsdc || "").trim();
  if (!/^\d+(\.\d+)?$/.test(cleanAmount)) {
    return {
      valid: false,
      code: "X402_MALFORMED",
      error: `Invalid x402 amount format: '${challenge.amountUsdc}'. Must be a positive decimal number.`
    };
  }
  const parsedAmount = parseFloat(cleanAmount);
  if (parsedAmount <= 0) {
    return {
      valid: false,
      code: "X402_MALFORMED",
      error: `Invalid x402 payment amount: '${challenge.amountUsdc}'. Must be strictly greater than 0.`
    };
  }

  // Check token address (must be allowed USDC or token on Base)
  const normalizedToken = challenge.tokenAddress.toLowerCase();
  const allowedTokensSet = new Set(config.allowedTokens.map((t) => t.toLowerCase()));
  if (!allowedTokensSet.has(normalizedToken)) {
    return {
      valid: false,
      code: "X402_INVALID_TOKEN",
      error: `Payment requested in unapproved token: ${challenge.tokenAddress}. Expected allowed token (e.g. Base USDC)`
    };
  }

  // Check merchant domain if configured
  if (!config.allowedMerchantDomains.includes("*")) {
    try {
      const url = new URL(challenge.resourceUri);
      const isAllowed = config.allowedMerchantDomains.some((d) =>
        url.hostname === d || url.hostname.endsWith(`.${d}`)
      );
      if (!isAllowed) {
        return {
          valid: false,
          code: "X402_UNAUTHORIZED_MERCHANT",
          error: `Resource domain ${url.hostname} is not in allowed merchant domains list`
        };
      }
    } catch {
      return {
        valid: false,
        code: "X402_MALFORMED",
        error: `Invalid resource URI: ${challenge.resourceUri}`
      };
    }
  }

  // Check amount against maxPaymentPerChallengeUsdc
  const spendCheck = validateTokenSpend(
    challenge.tokenAddress,
    challenge.amountUsdc,
    {
      maxNativePerTx: "0.05",
      maxNativeDaily: "0.2",
      maxTokenPerTx: { [normalizedToken]: config.maxPaymentPerChallengeUsdc },
      maxTokenDaily: { [normalizedToken]: config.maxDailyX402Usdc }
    },
    tracker,
    now
  );

  if (!spendCheck.valid) {
    return {
      valid: false,
      code: "X402_EXCEEDS_CAP",
      error: `x402 payment of ${challenge.amountUsdc} USDC exceeds ceiling: ${spendCheck.error}`
    };
  }

  if (usedNonces) {
    usedNonces.add(challenge.nonce);
  }

  return {
    valid: true,
    sanitizedChallenge: {
      ...challenge,
      merchant: getAddress(challenge.merchant)
    }
  };
}
