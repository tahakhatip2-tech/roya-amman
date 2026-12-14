import { afterEach, describe, expect, it, vi } from "vitest";

import { createSupabaseFetch } from "./fetch";

function stubFetch() {
  const mock = vi.fn<typeof fetch>(async () => new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", mock);
  return mock;
}

function sentHeaders(mock: ReturnType<typeof stubFetch>) {
  const init = mock.mock.calls[0]?.[1];
  return new Headers(init?.headers);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createSupabaseFetch", () => {
  it("sends an opaque publishable key as apikey without a bearer token", async () => {
    const mock = stubFetch();
    const request = createSupabaseFetch("sb_publishable_test");

    await request("https://example.supabase.co/rest/v1/news_posts", {
      headers: { Authorization: "Bearer sb_publishable_test", apikey: "stale" },
    });

    const headers = sentHeaders(mock);
    expect(headers.get("apikey")).toBe("sb_publishable_test");
    expect(headers.get("authorization")).toBeNull();
  });

  it("sends an opaque secret key as apikey without a bearer token", async () => {
    const mock = stubFetch();
    const request = createSupabaseFetch("sb_secret_test");

    await request("https://example.supabase.co/auth/v1/admin/users", {
      headers: { Authorization: "Bearer sb_secret_test" },
    });

    const headers = sentHeaders(mock);
    expect(headers.get("apikey")).toBe("sb_secret_test");
    expect(headers.get("authorization")).toBeNull();
  });

  it("preserves a signed-in user's JWT authorization header", async () => {
    const mock = stubFetch();
    const request = createSupabaseFetch("sb_publishable_test");
    const userJwt = "Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyIn0.signature";

    await request("https://example.supabase.co/rest/v1/user_roles", {
      headers: { Authorization: userJwt },
    });

    const headers = sentHeaders(mock);
    expect(headers.get("authorization")).toBe(userJwt);
    expect(headers.get("apikey")).toBe("sb_publishable_test");
  });

  it("keeps bearer auth for legacy JWT keys", async () => {
    const mock = stubFetch();
    const legacyKey = "eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiJ9.signature";
    const request = createSupabaseFetch(legacyKey);

    await request("https://example.supabase.co/rest/v1/news_posts", {
      headers: { Authorization: `Bearer ${legacyKey}` },
    });

    const headers = sentHeaders(mock);
    expect(headers.get("authorization")).toBe(`Bearer ${legacyKey}`);
    expect(headers.get("apikey")).toBe(legacyKey);
  });
});
