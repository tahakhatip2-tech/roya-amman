import { z } from "zod";
import { distance, point } from "@turf/turf";
import type { Database } from "@/integrations/supabase/types";
export const DEMO_WORKSPACE = "00000000-0000-0000-0000-000000000001";
type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type Employee = Row<"employees">;
export type Zone = Row<"cleaning_zones">;
export type JobTitle = Row<"job_titles">;
export type PlatformData = {
  workspaceId: string;
  workspaceName: string;
  demo: boolean;
  employees: Employee[];
  cities: Row<"cities">[];
  zones: Zone[];
  jobTitles: JobTitle[];
  vehicles: Row<"vehicles">[];
  routes: Row<"assigned_routes">[];
  facilities: Row<"landfill_facilities">[];
  waste: Row<"waste_collection_operations">[];
  alerts: Row<"notifications">[];
  summary: {
    employees: number;
    working: number;
    outside: number;
    absent: number;
    leave: number;
    vehicles: number;
    operating: number;
    maintenance: number;
    zones: number;
    waste: number;
    alerts: number;
  };
};
export const summarySchema = z.object({
  employees: z.number(),
  working: z.number(),
  outside: z.number(),
  absent: z.number(),
  leave: z.number(),
  vehicles: z.number(),
  operating: z.number(),
  maintenance: z.number(),
  zones: z.number(),
  waste: z.number(),
  alerts: z.number(),
});
export const sections = [
  "dashboard",
  "employees",
  "cities",
  "zones",
  "fleet",
  "facilities",
  "routes",
  "operations",
  "attendance",
  "reports",
  "notifications",
  "settings",
] as const;
export type Section = (typeof sections)[number];
export const sectionSchema = z.enum(sections);
export const recordSchema = z.object({
  entity: z.enum(["employees", "cities", "zones", "fleet", "facilities", "routes"]),
  id: z.uuid().optional(),
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().max(40).default(""),
  city_id: z.string().default(""),
  zone_id: z.string().default(""),
  status: z.string().default(""),
  job_title: z.string().max(80).default(""),
  job_title_id: z.string().default(""),
  details: z.record(z.string(), z.union([z.string().max(2000), z.boolean()])).default({}),
  latitude: z.coerce.number().min(-90).max(90).default(31.9539),
  longitude: z.coerce.number().min(-180).max(180).default(35.9106),
  radius_m: z.coerce.number().int().positive().max(50000).default(500),
});
export type RecordInput = z.input<typeof recordSchema>;
export const fieldTypes = [
  "text",
  "number",
  "date",
  "tel",
  "email",
  "textarea",
  "select",
  "checkbox",
] as const;
export const jobFieldSchema = z.object({
  key: z.string().trim().regex(/^[a-z][a-z0-9_]{1,39}$/),
  label_ar: z.string().trim().min(1).max(80),
  label_en: z.string().trim().max(80).default(""),
  type: z.enum(fieldTypes).default("text"),
  required: z.boolean().default(false),
  options: z.array(z.string().trim().min(1).max(80)).max(50).default([]),
  placeholder_ar: z.string().trim().max(120).default(""),
  placeholder_en: z.string().trim().max(120).default(""),
});
export const jobFieldsSchema = z.array(jobFieldSchema).max(30).default([]);
export type JobField = z.infer<typeof jobFieldSchema>;
export const detailsSchema = z
  .record(z.string(), z.union([z.string().max(2000), z.boolean()]))
  .default({});
export type JobDetails = z.infer<typeof detailsSchema>;
export const jobTitleSchema = z.object({
  name: z.string().trim().min(2).max(80),
  code: z.string().trim().max(40).default(""),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#16a34a"),
  icon: z.string().trim().min(1).max(40).default("sparkles"),
});
export type JobTitleInput = z.input<typeof jobTitleSchema>;
export const jobTitleUpdateSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(2).max(80).optional(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  icon: z.string().trim().min(1).max(40).optional(),
  form_fields: z.array(jobFieldSchema).max(30).optional(),
});
export type JobTitleUpdateInput = z.infer<typeof jobTitleUpdateSchema>;

export function validateJobDetails(
  definitions: JobField[],
  raw: Record<string, unknown>,
): JobDetails {
  const fields = jobFieldsSchema.parse(definitions);
  const details: JobDetails = {};
  for (const field of fields) {
    const value = raw[field.key];
    if (field.type === "checkbox") {
      const checked = value === true || value === "true" || value === "on" || value === "1";
      if (field.required && !checked) throw new Error(`الحقل "${field.label_ar}" مطلوب`);
      if (checked) details[field.key] = true;
      continue;
    }
    const text =
      typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim();
    if (!text) {
      if (field.required) throw new Error(`الحقل "${field.label_ar}" مطلوب`);
      continue;
    }
    if (text.length > 500) throw new Error(`الحقل "${field.label_ar}" طويل جداً`);
    if (field.type === "number" && !Number.isFinite(Number(text))) {
      throw new Error(`الحقل "${field.label_ar}" يجب أن يكون رقماً`);
    }
    if (field.type === "date" && Number.isNaN(new Date(text).getTime())) {
      throw new Error(`الحقل "${field.label_ar}" تاريخ غير صالح`);
    }
    if (field.type === "select" && field.options.length && !field.options.includes(text)) {
      throw new Error(`قيمة غير صالحة للحقل "${field.label_ar}"`);
    }
    details[field.key] = text;
  }
  return details;
}

export function readJobDetails(value: unknown): JobDetails {
  const parsed = detailsSchema.safeParse(value);
  return parsed.success ? parsed.data : {};
}

export const employeeAccountSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().max(40).default(""),
  phone: z.string().trim().min(6).max(32),
  password: z.string().min(8).max(72),
  job_title: z.string().trim().max(80).default(""),
  job_title_id: z.union([z.uuid(), z.literal("")]).default(""),
  details: detailsSchema,
  city_id: z.string().default(""),
  zone_id: z.string().default(""),
  new_zone: z
    .object({
      name: z.string().trim().min(2).max(120),
      code: z.string().trim().max(40).default(""),
      latitude: z.coerce.number().min(-90).max(90),
      longitude: z.coerce.number().min(-180).max(180),
      radius_m: z.coerce.number().int().positive().max(50000),
    })
    .nullable()
    .default(null),
});
export type EmployeeAccountInput = z.input<typeof employeeAccountSchema>;
export function insideZone(
  lat: number,
  lng: number,
  zone: Pick<Zone, "latitude" | "longitude" | "radius_m">,
) {
  return (
    distance(point([lng, lat]), point([zone.longitude, zone.latitude]), { units: "meters" }) <=
    zone.radius_m
  );
}
export function attendanceAllowed(
  lat: number,
  lng: number,
  accuracy: number,
  zone: Pick<Zone, "latitude" | "longitude" | "radius_m">,
) {
  return accuracy >= 0 && accuracy <= 100 && insideZone(lat, lng, zone);
}
export const attendanceSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().min(0).max(100),
  type: z.enum(["check_in", "check_out"]),
  photo: z.string().max(7000000).startsWith("data:image/jpeg;base64,"),
});
export function netWeight(gross: number, tare: number) {
  if (!Number.isFinite(gross) || !Number.isFinite(tare) || gross < tare || tare < 0)
    throw new Error("Invalid weights");
  return gross - tare;
}
