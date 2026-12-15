"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getAuthContext } from "@/lib/auth/context";
import { normalizePhone, phoneToLoginEmail } from "@/lib/auth/login-email";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  attendanceAllowed,
  attendanceSchema,
  employeeAccountSchema,
  jobFieldsSchema,
  jobTitleSchema,
  jobTitleUpdateSchema,
  recordSchema,
  validateJobDetails,
  type JobField,
} from "./domain";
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
      const jobTitleId = data.job_title_id || null;
      let jobTitleName = data.job_title || "عامل نظافة";
      let fields: JobField[] = [];
      if (jobTitleId) {
        const { data: title, error: titleError } = await supabase
          .from("job_titles")
          .select("name, form_fields")
          .eq("id", jobTitleId)
          .maybeSingle();
        if (titleError) throw new Error(titleError.message);
        if (!title) throw new Error("المسمى الوظيفي غير صالح");
        const parsedFields = jobFieldsSchema.safeParse(title.form_fields);
        if (!parsedFields.success) throw new Error("تعريف حقول المسمى الوظيفي غير صالح");
        jobTitleName = title.name;
        fields = parsedFields.data;
      }
      const details = validateJobDetails(fields, data.details);
      result = await supabase
        .from("employees")
        .upsert({
          ...common,
          full_name: data.name,
          employee_code: data.code,
          job_title: jobTitleName,
          job_title_id: jobTitleId,
          details,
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

export async function createJobTitle(input: unknown) {
  const data = jobTitleSchema.parse(input);
  const { supabase, user } = await getAuthContext();
  await getManagedWorkspace(supabase, user.id);

  const { data: created, error } = await supabase
    .from("job_titles")
    .insert({ name: data.name, code: data.code, color: data.color, icon: data.icon })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") throw new Error("هذا المسمى الوظيفي موجود مسبقاً");
    throw new Error(error.message);
  }

  revalidateOperations();
  return created;
}

export async function updateJobTitle(input: unknown) {
  const data = jobTitleUpdateSchema.parse(input);
  const { supabase, user } = await getAuthContext();
  await getManagedWorkspace(supabase, user.id);

  const { id, ...parsed } = data;
  const changes: {
    name?: string;
    color?: string;
    icon?: string;
    form_fields?: JobField[];
  } = {};
  if (parsed.name !== undefined) changes.name = parsed.name;
  if (parsed.color !== undefined) changes.color = parsed.color;
  if (parsed.icon !== undefined) changes.icon = parsed.icon;
  if (parsed.form_fields !== undefined) changes.form_fields = parsed.form_fields;
  const { data: updated, error } = await supabase
    .from("job_titles")
    .update(changes)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") throw new Error("هذا المسمى الوظيفي موجود مسبقاً");
    throw new Error(error.message);
  }

  revalidateOperations();
  return updated;
}

export async function setJobTitleActive(input: unknown) {
  const data = z.object({ id: z.uuid(), is_active: z.boolean() }).parse(input);
  const { supabase, user } = await getAuthContext();
  await getManagedWorkspace(supabase, user.id);

  if (!data.is_active) {
    const { data: remaining } = await supabase
      .from("job_titles")
      .select("id")
      .eq("is_active", true)
      .neq("id", data.id)
      .limit(1);
    if (!remaining?.length) throw new Error("يجب الإبقاء على مسمى وظيفي نشط واحد على الأقل");
  }

  const { error } = await supabase
    .from("job_titles")
    .update({ is_active: data.is_active })
    .eq("id", data.id);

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

export async function registerEmployeeWithAccount(input: unknown) {
  const data = employeeAccountSchema.parse(input);
  const { supabase, user } = await getAuthContext();
  const membership = await getManagedWorkspace(supabase, user.id);

  const phone = normalizePhone(data.phone);
  const loginEmail = phoneToLoginEmail(data.phone);
  if (!phone || phone.length < 8 || !loginEmail) {
    throw new Error("يرجى إدخال رقم هاتف صحيح");
  }

  let zoneId = data.zone_id || null;
  if (!zoneId && !data.new_zone) {
    throw new Error("يرجى اختيار منطقة عمل أو تحديدها على الخريطة");
  }
  if (zoneId) {
    const { data: zone } = await supabase
      .from("cleaning_zones")
      .select("id")
      .eq("id", zoneId)
      .eq("workspace_id", membership.workspaceId)
      .maybeSingle();
    if (!zone) throw new Error("منطقة العمل المحددة غير صالحة");
  }

  const admin = createAdminSupabaseClient();

  const { data: existingPhone, error: phoneError } = await admin
    .from("employees")
    .select("id")
    .eq("phone", phone)
    .limit(1)
    .maybeSingle();
  if (phoneError) {
    if (/column .*phone.* does not exist|employees\.phone/i.test(phoneError.message)) {
      throw new Error("قاعدة البيانات غير محدّثة: طبّق الهجرة 0006_employee_accounts.sql أولاً");
    }
    throw new Error(phoneError.message);
  }
  if (existingPhone) throw new Error("رقم الهاتف مسجّل مسبقاً");

  const jobTitleId = data.job_title_id || null;
  let jobTitleName = data.job_title || "عامل نظافة";
  let detailFields: JobField[] = [];
  if (jobTitleId) {
    const { data: title, error: titleError } = await supabase
      .from("job_titles")
      .select("name, is_active, form_fields")
      .eq("id", jobTitleId)
      .maybeSingle();
    if (titleError) throw new Error(titleError.message);
    if (!title || !title.is_active) throw new Error("المسمى الوظيفي غير صالح أو مؤرشف");
    const parsedFields = jobFieldsSchema.safeParse(title.form_fields);
    if (!parsedFields.success) throw new Error("تعريف حقول المسمى الوظيفي غير صالح");
    jobTitleName = title.name;
    detailFields = parsedFields.data;
  }
  const details = validateJobDetails(detailFields, data.details);

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: loginEmail,
    password: data.password,
    email_confirm: true,
    user_metadata: { display_name: data.name, phone },
  });
  if (createError || !created.user) {
    const message = createError?.message ?? "";
    if (/already|registered|exists/i.test(message)) {
      throw new Error(
        "يوجد حساب دخول سابق لهذا الرقم دون سجل موظف (محاولة فاشلة سابقة). احذفه من Authentication ثم أعد المحاولة",
      );
    }
    throw new Error(message || "تعذر إنشاء حساب الدخول");
  }
  const newUserId = created.user.id;

  let createdZoneId: string | null = null;
  try {
    if (!zoneId && data.new_zone) {
      const zoneCode = data.new_zone.code || `Z-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const { data: zoneRow, error: zoneError } = await supabase
        .from("cleaning_zones")
        .insert({
          workspace_id: membership.workspaceId,
          city_id: data.city_id || null,
          name: data.new_zone.name,
          code: zoneCode,
          latitude: data.new_zone.latitude,
          longitude: data.new_zone.longitude,
          radius_m: data.new_zone.radius_m,
        })
        .select("id")
        .single();
      if (zoneError) throw new Error(zoneError.message);
      zoneId = zoneRow.id;
      createdZoneId = zoneRow.id;
    }

    const { error: roleError } = await admin.from("user_roles").insert({
      user_id: newUserId,
      workspace_id: membership.workspaceId,
      role: "employee",
    });
    if (roleError) throw new Error(roleError.message);

    const employeeCode = data.code || `EMP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const { data: employee, error: employeeError } = await supabase
      .from("employees")
      .insert({
        workspace_id: membership.workspaceId,
        user_id: newUserId,
        employee_code: employeeCode,
        full_name: data.name,
        job_title: jobTitleName,
        job_title_id: jobTitleId,
        details,
        city_id: data.city_id || null,
        zone_id: zoneId,
        status: "off_duty",
        phone,
      })
      .select("id")
      .single();
    if (employeeError) throw new Error(employeeError.message);

    revalidateOperations();
    revalidatePath("/worker");

    return {
      employeeId: employee.id,
      phone,
      loginEmail,
      password: data.password,
    };
  } catch (error) {
    if (createdZoneId) {
      await supabase
        .from("cleaning_zones")
        .delete()
        .eq("id", createdZoneId)
        .eq("workspace_id", membership.workspaceId);
    }
    await admin.from("employees").delete().eq("user_id", newUserId);
    await admin.from("user_roles").delete().eq("user_id", newUserId);
    await admin.auth.admin.deleteUser(newUserId).catch(() => {});
    throw error;
  }
}
