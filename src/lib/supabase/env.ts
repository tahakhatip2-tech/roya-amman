export type SupabaseEnv = {
  url: string;
  key: string;
};

function requireValue(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing Supabase environment variable: ${name}`);
  }
  return value;
}

function firstValue(...values: Array<string | undefined>): string | undefined {
  return values.find((value) => typeof value === "string" && value.trim().length > 0);
}

function assertNotSecretKey(name: string, key: string): string {
  if (key.startsWith("sb_secret_")) {
    throw new Error(`${name} must contain a Supabase publishable key, not a secret key`);
  }
  return key;
}

export function getSupabasePublicEnv(): SupabaseEnv {
  return {
    url: requireValue("NEXT_PUBLIC_SUPABASE_URL", process.env["NEXT_PUBLIC_SUPABASE_URL"]),
    key: assertNotSecretKey(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      requireValue(
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
      ),
    ),
  };
}

export function getSupabaseServerEnv(): SupabaseEnv {
  return {
    url: requireValue(
      "NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL",
      firstValue(process.env["NEXT_PUBLIC_SUPABASE_URL"], process.env["SUPABASE_URL"]),
    ),
    key: assertNotSecretKey(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or SUPABASE_PUBLISHABLE_KEY",
      requireValue(
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or SUPABASE_PUBLISHABLE_KEY",
        firstValue(
          process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
          process.env["SUPABASE_PUBLISHABLE_KEY"],
        ),
      ),
    ),
  };
}
