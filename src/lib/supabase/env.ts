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

export function getSupabasePublicEnv(): SupabaseEnv {
  return {
    url: requireValue("NEXT_PUBLIC_SUPABASE_URL", process.env["NEXT_PUBLIC_SUPABASE_URL"]),
    key: requireValue(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
    ),
  };
}

export function getSupabaseServerEnv(): SupabaseEnv {
  return {
    url: requireValue(
      "NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL",
      process.env["NEXT_PUBLIC_SUPABASE_URL"] ?? process.env["SUPABASE_URL"],
    ),
    key: requireValue(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or SUPABASE_PUBLISHABLE_KEY",
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ??
        process.env["SUPABASE_PUBLISHABLE_KEY"],
    ),
  };
}
