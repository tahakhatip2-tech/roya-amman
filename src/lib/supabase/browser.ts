"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { getSupabasePublicEnv } from "./env";
import { createSupabaseFetch } from "./fetch";

let client: SupabaseClient<Database> | undefined;

export function getBrowserSupabase(): SupabaseClient<Database> {
  if (!client) {
    const { url, key } = getSupabasePublicEnv();
    client = createBrowserClient<Database>(url, key, {
      global: { fetch: createSupabaseFetch(key) },
    });
  }
  return client;
}
