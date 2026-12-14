import { afterEach, describe, expect, it, vi } from "vitest";

import { getSupabasePublicEnv, getSupabaseServerEnv } from "./env";

const url = "https://example.supabase.co";

afterEach(() => {
  vi.unstubAllEnvs();
});

function clearPublicEnv() {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
}

describe("Supabase environment", () => {
  it("reads the Next.js public variable names", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");

    expect(getSupabasePublicEnv()).toEqual({
      url,
      key: "sb_publishable_test",
    });
  });

  it("rejects a secret key in the public environment", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_secret_test");

    expect(() => getSupabasePublicEnv()).toThrow(/publishable key, not a secret key/i);
  });

  it("falls back to the conventional server variable names", () => {
    clearPublicEnv();
    vi.stubEnv("SUPABASE_URL", url);
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_server");

    expect(getSupabaseServerEnv()).toEqual({
      url,
      key: "sb_publishable_server",
    });
  });

  it("rejects a secret key in the server publishable fallback", () => {
    clearPublicEnv();
    vi.stubEnv("SUPABASE_URL", url);
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_secret_server");

    expect(() => getSupabaseServerEnv()).toThrow(/publishable key, not a secret key/i);
  });

  it("treats empty values as missing instead of silently using them", () => {
    clearPublicEnv();
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");

    expect(() => getSupabaseServerEnv()).toThrow(/Missing Supabase environment variable/i);
  });
});
