import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { getSupabaseServerEnv } from "./env";
import { createSupabaseFetch } from "./fetch";

export function createAdminSupabaseClient() {
  const { url } = getSupabaseServerEnv();
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];

  if (!key) {
    throw new Error("Missing Supabase environment variable: SUPABASE_SERVICE_ROLE_KEY");
  }

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createSupabaseFetch(key) },
  });
}
