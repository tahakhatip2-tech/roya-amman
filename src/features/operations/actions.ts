"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth/context";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { attendanceAllowed, attendanceSchema, recordSchema } from "./domain";
import { getManagedWorkspace } from "./data";

function revalidateOperations() {
  revalidatePath("/manage");
  revalidatePath("/dashboard");
  revalidatePath("/[module]", "page");
}

export async function saveRecord(input: unknown) {
  const data = recordSchema.parse(input);
  const { supabase, user } = await getAuthContext();
  const membership = await getManagedWorkspace(supabase, user.id);
  const workspace_id = membership.workspaceId;

  const common = { workspace_id, ...(data.id ? { id: data.id } : {}) };
  let result: { data: { id: string } | null; error: { message: string } | null };

  switch (data.entity) {
    case "employees": {
      if (!data.code) throw new Error("Employee ID is required");
      const status = z
        .enum(["working", "off_duty", "leave", "absent", "outside"])
        .parse(data.status || "off_duty");
      result = await supabase
        .from("employees")
        .upsert({
          ...common,
          full_name: data.name,
          employee_code: data.code,
          job_title: data.job_title || "عامل نظافة",
          city_id: data.city_id || null,
          zone_id: data.zone_id || null,
          status,
        })
        .select("id")
        .single();
      break;
    }
    case "cities":
      result = await supabase
        .from("cities")
        .upsert({
          ...common,
          name: data.name,
          name_en: data.code,
          latitude: data.latitude,
          longitude: data.longitude,
        })
        .select("id")
        .single();
      break;
    case "zones":
      if (!data.code) throw new Error("Zone code is required");
      result = await supabase
        .from("cleaning_zones")
        .upsert({
          ...common,
          name: data.name,
          code: data.code,
          city_id: data.city_id || null,
          latitude: data.latitude,
          longitude: data.longitude,
          radius_m: data.radius_m,
        })
        .select("id")
        .single();
      break;
    case "fleet":
      result = await supabase
        .from("vehicles")
        .upsert({
          ...common,
          plate_number: data.name,
          category: data.job_title || "ضاغطة نفايات",
          city_id: data.city_id || null,
          status: z.enum(["operating", "ready", "maintenance"]).parse(data.status || "ready"),
        })
        .select("id")
        .single();
      break;
    case "facilities":
      result = await supabase
        .from("landfill_facilities")
        .upsert({
          ...common,
          name: data.name,
          latitude: data.latitude,
          longitude: data.longitude,
        })
        .select("id")
        .single();
      break;
    case "routes":
      result = await supabase
        .from("assigned_routes")
        .upsert({
          ...common,
          name: data.name,
          zone_id: data.zone_id || null,
        })
        .select("id")
        .single();
      break;
  }

  if (result.error) throw new Error(result.error.message);
  revalidateOperations();
  return result.data;
}

export async function deleteRecord(input: unknown) {
  const data = z.object({ entity: recordSchema.shape.entity, id: z.uuid() }).parse(input);
  const { supabase, user } = await getAuthContext();
  const membership = await getManagedWorkspace(supabase, user.id);

  const tables = {
    employees: "employees",
    cities: "cities",
    zones: "cleaning_zones",
    fleet: "vehicles",
    facilities: "landfill_facilities",
    routes: "assigned_routes",
  } as const;

  const { error } = await supabase
    .from(tables[data.entity])
    .delete()
    .eq("id", data.id)
    .eq("workspace_id", membership.workspaceId);

  if (error) throw new Error(error.message);
  revalidateOperations();
  return { success: true };
}

export async function resolveAlert(input: unknown) {
  const id = z.uuid().parse(input);
  const { supabase, user } = await getAuthContext();
  const membership = await getManagedWorkspace(supabase, user.id);

  const { error } = await supabase
    .from("notifications")
    .update({ resolved: true })
    .eq("id", id)
    .eq("workspace_id", membership.workspaceId);

  if (error) throw new Error(error.message);
  revalidateOperations();
  return { success: true };
}

export async function submitAttendance(input: unknown) {
  const data = attendanceSchema.parse(input);
  const { supabase, user } = await getAuthContext();

  const { data: employee, error } = await supabase
    .from("employees")
    .select("*")
    .eq("user_id", user.id)
    .limit(1)
    .single();

  if (error || !employee?.zone_id) {
    throw new Error("An assigned work zone is required");
  }

  const { data: zone } = await supabase
    .from("cleaning_zones")
    .select("*")
    .eq("id", employee.zone_id)
    .single();

  if (!zone || !attendanceAllowed(data.latitude, data.longitude, data.accuracy, zone)) {
    throw new Error("Outside your zone or insufficient GPS accuracy");
  }

  const bytes = Buffer.from(data.photo.slice("data:image/jpeg;base64,".length), "base64");

  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.length > 5_000_000) {
    throw new Error("Invalid camera photo");
  }

  const path = `${user.id}/${crypto.randomUUID()}.jpg`;
  const upload = await supabase.storage
    .from("attendance-photos")
    .upload(path, bytes, { contentType: "image/jpeg" });

  if (upload.error) throw new Error(upload.error.message);

  const { data: record, error: insertError } = await supabase
    .from("attendance_records")
    .insert({
      workspace_id: employee.workspace_id,
      employee_id: employee.id,
      user_id: user.id,
      attendance_type: data.type,
      latitude: data.latitude,
      longitude: data.longitude,
      accuracy_m: data.accuracy,
      photo_path: path,
    })
    .select("id,created_at")
    .single();

  if (insertError) throw new Error(insertError.message);

  revalidatePath("/worker");
  revalidatePath("/account");
  return record;
}

export async function assignAccount(input: unknown) {
  const data = z
    .object({
      email: z.email(),
      employeeId: z.uuid(),
      role: z.enum(["owner", "manager", "employee"]),
    })
    .parse(input);

  const { supabase, user } = await getAuthContext();
  const membership = await getManagedWorkspace(supabase, user.id);

  if (membership.role !== "owner") {
    throw new Error("Only company owners can assign account roles");
  }

  const { data: employee } = await supabase
    .from("employees")
    .select("id")
    .eq("id", data.employeeId)
    .eq("workspace_id", membership.workspaceId)
    .single();

  if (!employee) throw new Error("Employee not found in your company");

  const admin = createAdminSupabaseClient();
  const { data: users, error } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (error) throw new Error(error.message);

  const target = users.users.find(
    (candidate) => candidate.email?.toLowerCase() === data.email.toLowerCase(),
  );

  if (!target) {
    throw new Error(
      "Account not found. Ask the employee to register and confirm their email first.",
    );
  }

  const { data: existing } = await admin
    .from("user_roles")
    .select("workspace_id, role")
    .eq("user_id", target.id);

  if (existing?.some((membershipRow) => membershipRow.workspace_id !== membership.workspaceId)) {
    throw new Error("This account already belongs to another company");
  }

  if (target.id === user.id && data.role !== "owner") {
    throw new Error("You cannot remove your own owner access");
  }

  const { data: linked } = await admin
    .from("employees")
    .select("id")
    .eq("user_id", target.id)
    .neq("id", data.employeeId)
    .limit(1)
    .maybeSingle();

  if (linked) throw new Error("This account is already linked to another employee");

  const { error: roleError } = await admin.from("user_roles").upsert(
    {
      user_id: target.id,
      workspace_id: membership.workspaceId,
      role: data.role,
    },
    { onConflict: "user_id,workspace_id" },
  );

  if (roleError) throw new Error(roleError.message);

  const { error: employeeError } = await supabase
    .from("employees")
    .update({ user_id: target.id })
    .eq("id", employee.id)
    .eq("workspace_id", membership.workspaceId);

  if (employeeError) throw new Error(employeeError.message);

  revalidatePath("/manage");
  return { success: true };
}
