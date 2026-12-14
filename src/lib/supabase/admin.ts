import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { getSupabaseServerEnv } from "./env";
import { createSupabaseFetch } from "./fetch";

export function createAdminSupabaseClient() {
  const { url } = getSupabaseServerEnv();
  const key = process.env["SUPABASE_SECRET_KEY"] ?? process.env["SUPABASE_SERVICE_ROLE_KEY"];

  if (!key) {
    throw new Error(
      "Missing Supabase environment variable: SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY",
    );
  }

  if (key.startsWith("sb_publishable_")) {
    throw new Error(
      "Supabase admin operations require a secret key; SUPABASE_SECRET_KEY must not contain a publishable key",
    );
  }

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createSupabaseFetch(key) },
  });
}
