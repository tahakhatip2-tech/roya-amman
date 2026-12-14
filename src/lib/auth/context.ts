import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AuthContext = {
  supabase: SupabaseClient<Database>;
  user: User;
};

export async function getAuthContext(): Promise<AuthContext> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Unauthorized");
  }

  return { supabase, user };
}
