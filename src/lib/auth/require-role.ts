import "server-only";

import { redirect } from "next/navigation";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireUser } from "./require-user";

export type AppRole = "owner" | "manager" | "employee";

export async function requireRole(allowed: readonly AppRole[]) {
  const user = await requireUser();
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("user_roles")
    .select("role, workspace_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error || !data || !allowed.includes(data.role as AppRole)) {
    redirect("/auth");
  }

  return {
    user,
    role: data.role as AppRole,
    workspaceId: data.workspace_id as string,
  };
}
