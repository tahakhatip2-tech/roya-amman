import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import type { Database } from "@/integrations/supabase/types";
import { getSupabaseServerEnv } from "./env";
import { createSupabaseFetch } from "./fetch";

export async function createServerSupabaseClient(): Promise<SupabaseClient<Database>> {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseServerEnv();

  return createServerClient<Database>(url, key, {
    global: { fetch: createSupabaseFetch(key) },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot mutate cookies. Middleware refreshes sessions.
        }
      },
    },
  });
}
