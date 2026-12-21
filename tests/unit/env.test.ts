import { describe, expect, it } from "vitest";
import { parseClientEnv, parseServerEnv } from "@/lib/env";

describe("parseClientEnv", () => {
  it("defaults NEXT_PUBLIC_SITE_URL when omitted", () => {
    const env = parseClientEnv({});
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
  });

  it("rejects malformed NEXT_PUBLIC_SITE_URL", () => {
    expect(() =>
      parseClientEnv({ NEXT_PUBLIC_SITE_URL: "not-a-valid-url" }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });
});

describe("parseServerEnv", () => {
  it("accepts minimal development environment using local libSQL", () => {
    const env = parseServerEnv({
      NODE_ENV: "development",
      TURSO_DATABASE_URL: "file:./local.db",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    });
    expect(env.TURSO_DATABASE_URL).toBe("file:./local.db");
    expect(env.NODE_ENV).toBe("development");
  });

  it("requires TURSO_AUTH_TOKEN when using a remote libsql:// URL", () => {
    expect(() =>
      parseServerEnv({
        NODE_ENV: "development",
        TURSO_DATABASE_URL: "libsql://mg-fitness-org.turso.io",
      }),
    ).toThrow(/TURSO_AUTH_TOKEN/);
  });

  it("rejects local file: database and missing AUTH_SECRET in production", () => {
    expect(() =>
      parseServerEnv({
        NODE_ENV: "production",
        TURSO_DATABASE_URL: "file:./local.db",
      }),
    ).toThrow(/AUTH_SECRET/);
  });

  it("accepts complete production configuration without Razorpay keys while deferred", () => {
    const env = parseServerEnv({
      NODE_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "https://mgfitnessgym.in",
      TURSO_DATABASE_URL: "libsql://mg-fitness-org.turso.io",
      TURSO_AUTH_TOKEN: "test-turso-token-value",
      AUTH_SECRET: "a".repeat(32),
    });
    expect(env.TURSO_DATABASE_URL).toBe("libsql://mg-fitness-org.turso.io");
    expect(env.RAZORPAY_KEY_ID).toBeUndefined();
  });
});
