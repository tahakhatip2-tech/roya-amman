import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { getAuthContext } from "@/lib/auth/context";
import { getSupabaseServerEnv } from "@/lib/supabase/env";
import { createSupabaseFetch } from "@/lib/supabase/fetch";
import {
  DEMO_WORKSPACE,
  summarySchema,
  type Employee,
  type PlatformData,
  type Zone,
} from "./domain";

export type ManagedWorkspace = {
  workspaceId: string;
  workspaceName: string;
  role: string;
};

export type AttendanceRecord = Database["public"]["Tables"]["attendance_records"]["Row"];

export type AttendanceOverview = {
  employee: Employee | null;
  zone: Zone | null;
  records: AttendanceRecord[];
};

export async function loadPlatformData(
  db: SupabaseClient<Database>,
  workspaceId: string,
  workspaceName: string,
  demo: boolean,
): Promise<PlatformData> {
  const [
    employees,
    cities,
    zones,
    jobTitles,
    vehicles,
    routes,
    facilities,
    waste,
    alerts,
    summary,
  ] = await Promise.all([
      db
        .from("employees")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("employee_code")
        .limit(200),
      db.from("cities").select("*").eq("workspace_id", workspaceId).order("name").limit(100),
      db
        .from("cleaning_zones")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("name")
        .limit(200),
      db.from("job_titles").select("*").order("name").limit(200),
      db
        .from("vehicles")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("plate_number")
        .limit(200),
      db
        .from("assigned_routes")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("name")
        .limit(100),
      db
        .from("landfill_facilities")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("name")
        .limit(100),
      db
        .from("waste_collection_operations")
        .select("*")
        .eq("workspace_id", workspaceId)
        .gte("collected_at", new Date(Date.now() - 7 * 86_400_000).toISOString())
        .order("collected_at")
        .limit(200),
      db
        .from("notifications")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(50),
      db.rpc("operational_summary", { w: workspaceId }),
    ]);

  for (const result of [
    employees,
    cities,
    zones,
    jobTitles,
    vehicles,
    routes,
    facilities,
    waste,
    alerts,
    summary,
  ]) {
    if (result.error) throw new Error(result.error.message);
  }

  return {
    workspaceId,
    workspaceName,
    demo,
    employees: employees.data ?? [],
    cities: cities.data ?? [],
    zones: zones.data ?? [],
    jobTitles: jobTitles.data ?? [],
    vehicles: vehicles.data ?? [],
    routes: routes.data ?? [],
    facilities: facilities.data ?? [],
    waste: waste.data ?? [],
    alerts: alerts.data ?? [],
    summary: summarySchema.parse(summary.data),
  };
}

export async function getPublicOperationsData(): Promise<PlatformData> {
  const { url, key } = getSupabaseServerEnv();
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createSupabaseFetch(key) },
  });

  return loadPlatformData(db, DEMO_WORKSPACE, "رؤية عمان", true);
}

export async function getManagedWorkspace(
  db: SupabaseClient<Database>,
  userId: string,
): Promise<ManagedWorkspace> {
  const { data, error } = await db
    .from("user_roles")
    .select("workspace_id, role, workspaces(name)")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Create your company workspace first");
  if (!["owner", "manager"].includes(data.role)) {
    throw new Error("Administration access is restricted");
  }

  return {
    workspaceId: data.workspace_id,
    workspaceName: data.workspaces?.name ?? "",
    role: data.role,
  };
}

export async function getCompanyOperationsData(): Promise<PlatformData | null> {
  const { supabase, user } = await getAuthContext();

  const { data: exists, error } = await supabase
    .from("user_roles")
    .select("id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!exists) return null;

  const workspace = await getManagedWorkspace(supabase, user.id);
  return loadPlatformData(supabase, workspace.workspaceId, workspace.workspaceName, false);
}

export async function getAttendanceOverview(): Promise<AttendanceOverview> {
  const { supabase, user } = await getAuthContext();

  const { data: employee, error } = await supabase
    .from("employees")
    .select("*")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!employee) return { employee: null, zone: null, records: [] };

  let zone: Zone | null = null;
  if (employee.zone_id) {
    const zoneResult = await supabase
      .from("cleaning_zones")
      .select("*")
      .eq("id", employee.zone_id)
      .single();
    if (zoneResult.error) throw new Error("Attendance data unavailable");
    zone = zoneResult.data;
  }

  const recordsResult = await supabase
    .from("attendance_records")
    .select("*")
    .eq("employee_id", employee.id)
    .order("created_at", { ascending: false })
    .limit(31);

  if (recordsResult.error) throw new Error("Attendance data unavailable");

  return { employee, zone, records: recordsResult.data ?? [] };
}
