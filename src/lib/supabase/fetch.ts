const OPAQUE_KEY_PREFIXES = ["sb_publishable_", "sb_secret_"];

export function createSupabaseFetch(apiKey: string): typeof fetch {
  const isOpaqueKey = OPAQUE_KEY_PREFIXES.some((prefix) => apiKey.startsWith(prefix));

  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    if (isOpaqueKey && headers.get("Authorization") === `Bearer ${apiKey}`) {
      headers.delete("Authorization");
    }

    headers.set("apikey", apiKey);
    return fetch(input, { ...init, headers });
  };
}
