import { describe, it, expect } from "vitest";
import { verifyEndpointSecurity } from "../src/verifiers/endpoint.js";

describe("Endpoint Security Verifier (mcp-technical-verification integration)", () => {
  it("should pass-through safely when no domain or webhook is given", async () => {
    const res = await verifyEndpointSecurity({});
    expect(res.allowed).toBe(true);
    expect(res.score).toBe(100);
  });

  it("should verify live domain cloudflare.com", async () => {
    const res = await verifyEndpointSecurity({ domain: "cloudflare.com" });
    expect(res.score).toBeGreaterThanOrEqual(70);
    expect(res.allowed).toBe(true);
    expect(res.details?.sslValid).toBe(true);
  });

  it("should verify webhook reachability for a live public endpoint", async () => {
    const res = await verifyEndpointSecurity({ webhookUrl: "https://httpbin.org/status/200" });
    expect(res.allowed).toBe(true);
    expect(res.details?.webhookReachability).toBe(true);
  });

  it("should block SSRF loopback endpoints", async () => {
    const res = await verifyEndpointSecurity({ webhookUrl: "http://127.0.0.1:8080" });
    expect(res.allowed).toBe(false);
    expect(res.score).toBe(0);
  });
});
